use anchor_lang::prelude::*;
use crate::state::{Tournament, TournamentStatus};
use crate::errors::SolDuelError;

pub fn create_tournament(
    ctx: Context<CreateTournament>,
    name: String,
    description: String,
    entry_fee: u64,
    max_participants: u32,
) -> Result<()> {
    require!(name.len() <= 64, SolDuelError::NameTooLong);
    require!(description.len() <= 512, SolDuelError::DescriptionTooLong);
    require!(entry_fee > 0, SolDuelError::InvalidEntryFee);
    require!(max_participants >= 2, SolDuelError::InvalidMaxParticipants);

    let tournament = &mut ctx.accounts.tournament;
    tournament.bump = *ctx.bumps.get("tournament").unwrap();
    tournament.creator = ctx.accounts.creator.key();
    tournament.name = name;
    tournament.description = description;
    tournament.created_at = Clock::get()?.unix_timestamp;
    tournament.status = TournamentStatus::Active;
    tournament.entry_fee = entry_fee;
    tournament.max_participants = max_participants;
    tournament.current_participants = 0;
    tournament.total_pool = 0;
    tournament.available_pool = 0;
    tournament.fees_collected = 0;

    emit!(TournamentCreatedEvent {
        tournament: tournament.key(),
        creator: tournament.creator,
        entry_fee,
        max_participants,
    });

    Ok(())
}

#[derive(Accounts)]
#[instruction(name: String, description: String)]
pub struct CreateTournament<'info> {
    #[account(
        init,
        payer = creator,
        space = 8 + std::mem::size_of::<Tournament>() + 64 + 512,
        seeds = [b"tournament".as_ref(), creator.key().as_ref()],
        bump,
    )]
    pub tournament: Account<'info, Tournament>,

    #[account(mut)]
    pub creator: Signer<'info>,

    pub system_program: Program<'info, System>,
}

#[event]
pub struct TournamentCreatedEvent {
    pub tournament: Pubkey,
    pub creator: Pubkey,
    pub entry_fee: u64,
    pub max_participants: u32,
}
