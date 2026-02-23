use anchor_lang::prelude::*;
use anchor_spl::token::{self, Token, TokenAccount, Transfer};

use crate::state::{Tournament, Participant, TournamentStatus, EscrowVault};
use crate::errors::SolDuelError;

pub fn register_participant(
    ctx: Context<RegisterParticipant>,
    prediction: u32,
) -> Result<()> {
    let tournament = &mut ctx.accounts.tournament;

    require_eq!(
        tournament.status,
        TournamentStatus::Active,
        SolDuelError::InvalidTournamentStatus
    );
    require!(
        tournament.current_participants < tournament.max_participants,
        SolDuelError::TournamentFull
    );

    // Transfer entry fee to escrow vault
    let cpi_accounts = Transfer {
        from: ctx.accounts.user_token_account.to_account_info(),
        to: ctx.accounts.escrow_token_account.to_account_info(),
        authority: ctx.accounts.user.to_account_info(),
    };

    let cpi_program = ctx.accounts.token_program.to_account_info();
    let cpi_ctx = CpiContext::new(cpi_program, cpi_accounts);

    token::transfer(cpi_ctx, tournament.entry_fee)?;

    // Create participant record
    let participant = &mut ctx.accounts.participant;
    participant.bump = *ctx.bumps.get("participant").unwrap();
    participant.tournament = tournament.key();
    participant.user = ctx.accounts.user.key();
    participant.prediction = prediction;
    participant.entry_fee_paid = tournament.entry_fee;
    participant.registered_at = Clock::get()?.unix_timestamp;
    participant.won = false;
    participant.prize_amount = 0;
    participant.prize_claimed = false;

    // Update tournament state
    tournament.current_participants += 1;
    tournament.total_pool += tournament.entry_fee;
    tournament.available_pool += tournament.entry_fee;
    tournament.fees_collected += (tournament.entry_fee / 100);

    // Update escrow vault
    let escrow = &mut ctx.accounts.escrow_vault;
    escrow.total_amount += tournament.entry_fee;

    emit!(ParticipantRegisteredEvent {
        tournament: tournament.key(),
        participant: participant.key(),
        user: participant.user,
        prediction,
        entry_fee: tournament.entry_fee,
    });

    Ok(())
}

#[derive(Accounts)]
pub struct RegisterParticipant<'info> {
    #[account(mut)]
    pub tournament: Account<'info, Tournament>,

    #[account(
        init,
        payer = user,
        space = 8 + std::mem::size_of::<Participant>(),
        seeds = [b"participant".as_ref(), tournament.key().as_ref(), user.key().as_ref()],
        bump,
    )]
    pub participant: Account<'info, Participant>,

    #[account(mut)]
    pub escrow_vault: Account<'info, EscrowVault>,

    #[account(mut)]
    pub user: Signer<'info>,

    #[account(
        mut,
        associated_token::mint = escrow_mint,
        associated_token::authority = user,
    )]
    pub user_token_account: Box<Account<'info, TokenAccount>>,

    #[account(
        mut,
        associated_token::mint = escrow_mint,
        associated_token::authority = escrow_vault,
    )]
    pub escrow_token_account: Box<Account<'info, TokenAccount>>,

    pub escrow_mint: Box<Account<'info, anchor_spl::token::Mint>>,
    pub token_program: Program<'info, Token>,
    pub system_program: Program<'info, System>,
}

#[event]
pub struct ParticipantRegisteredEvent {
    pub tournament: Pubkey,
    pub participant: Pubkey,
    pub user: Pubkey,
    pub prediction: u32,
    pub entry_fee: u64,
}
