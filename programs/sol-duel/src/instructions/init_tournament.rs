use anchor_lang::prelude::*;
// use anchor_spl::token::{TokenAccount, Token};

use crate::state::{Tournament, TournamentStatus, EscrowVault};
use crate::errors::SolDuelError;
use crate::utils::validate_prize_distribution;

pub fn init_tournament(
    ctx: Context<InitTournament>,
    name: String,
    description: String,
    entry_fee: u64,
    max_participants: u32,
    _prize_pool_total: u64,
    prize_distribution: Vec<u16>,
) -> Result<()> {
    require!(name.len() <= 64, SolDuelError::NameTooLong);
    require!(description.len() <= 512, SolDuelError::DescriptionTooLong);
    require!(entry_fee > 0, SolDuelError::InvalidEntryFee);
    require!(max_participants >= 2, SolDuelError::InvalidMaxParticipants);

    validate_prize_distribution(
        &prize_distribution
            .iter()
            .map(|&x| x as u16)
            .collect::<Vec<_>>(),
    )?;

    let tournament = &mut ctx.accounts.tournament;
    tournament.bump = *ctx.bumps.get("tournament").unwrap();
    tournament.creator = ctx.accounts.creator.key();
    tournament.name = name;
    tournament.description = description;
    tournament.created_at = Clock::get()?.unix_timestamp;
    tournament.status = TournamentStatus::Initialized;
    tournament.entry_fee = entry_fee;
    tournament.max_participants = max_participants;
    tournament.current_participants = 0;
    tournament.total_pool = 0;
    tournament.available_pool = 0;
    tournament.fees_collected = 0;
    tournament.winner = None;
    tournament.winning_prediction = None;
    tournament.randomness_request_id = None;
    tournament.vrf_callback_counter = 0;

    let escrow = &mut ctx.accounts.escrow_vault;
    escrow.bump = *ctx.bumps.get("escrow_vault").unwrap();
    escrow.tournament = tournament.key();
    escrow.total_amount = 0;
    escrow.released_for_distribution = false;

    emit!(TournamentInitializedEvent {
        tournament: tournament.key(),
        creator: tournament.creator,
        entry_fee,
        max_participants,
    });

    Ok(())
}

#[derive(Accounts)]
#[instruction(name: String, description: String)]
pub struct InitTournament<'info> {
    #[account(
        init,
        payer = creator,
        space = 8 + std::mem::size_of::<Tournament>() + 64 + 512,
        seeds = [b"tournament".as_ref(), creator.key().as_ref()],
        bump,
    )]
    pub tournament: Account<'info, Tournament>,

    #[account(
        init,
        payer = creator,
        space = 8 + std::mem::size_of::<EscrowVault>(),
        seeds = [b"escrow".as_ref(), tournament.key().as_ref()],
        bump,
    )]
    pub escrow_vault: Account<'info, EscrowVault>,

    #[account(mut)]
    pub creator: Signer<'info>,

    pub system_program: Program<'info, System>,
}

#[event]
pub struct TournamentInitializedEvent {
    pub tournament: Pubkey,
    pub creator: Pubkey,
    pub entry_fee: u64,
    pub max_participants: u32,
}
