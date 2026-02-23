use anchor_lang::prelude::*;
use anchor_spl::token::{self, Token, TokenAccount, Transfer};

use crate::state::{Tournament, Participant, TournamentStatus, EscrowVault};
use crate::errors::SolDuelError;

pub fn claim_prize(ctx: Context<ClaimPrize>) -> Result<()> {
    let tournament = &ctx.accounts.tournament;
    let participant = &mut ctx.accounts.participant;

    require_eq!(
        tournament.status,
        TournamentStatus::Resolved,
        SolDuelError::InvalidTournamentStatus
    );

    require!(
        tournament.winning_prediction == Some(participant.prediction),
        SolDuelError::NotWinner
    );

    require!(!participant.prize_claimed, SolDuelError::PrizeAlreadyClaimed);

    // Calculate prize (simplified - equal split among winners)
    let prize_amount = tournament.available_pool / tournament.current_participants as u64;

    // Transfer prize from escrow to participant
    let tournament_key = tournament.key();
    let seeds = &[
        b"escrow".as_ref(),
        tournament_key.as_ref(),
        &[ctx.accounts.escrow_vault.bump],
    ];
    let signer_seeds = &[&seeds[..]];

    let cpi_accounts = Transfer {
        from: ctx.accounts.escrow_token_account.to_account_info(),
        to: ctx.accounts.user_token_account.to_account_info(),
        authority: ctx.accounts.escrow_vault.to_account_info(),
    };

    let cpi_program = ctx.accounts.token_program.to_account_info();
    let cpi_ctx = CpiContext::new_with_signer(cpi_program, cpi_accounts, signer_seeds);

    token::transfer(cpi_ctx, prize_amount)?;

    // Update participant state
    participant.won = true;
    participant.prize_amount = prize_amount;
    participant.prize_claimed = true;

    emit!(PrizeClaimedEvent {
        tournament: tournament.key(),
        participant: participant.key(),
        user: participant.user,
        prize_amount,
    });

    Ok(())
}

#[derive(Accounts)]
pub struct ClaimPrize<'info> {
    #[account(mut)]
    pub tournament: Account<'info, Tournament>,

    #[account(mut)]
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
pub struct PrizeClaimedEvent {
    pub tournament: Pubkey,
    pub participant: Pubkey,
    pub user: Pubkey,
    pub prize_amount: u64,
}
