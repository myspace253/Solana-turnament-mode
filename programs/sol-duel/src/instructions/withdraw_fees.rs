use anchor_lang::prelude::*;
use anchor_spl::token::{self, Token, TokenAccount, Transfer};

use crate::state::{Tournament, EscrowVault};
use crate::errors::SolDuelError;

pub fn withdraw_fees(ctx: Context<WithdrawFees>) -> Result<()> {
    let tournament = &ctx.accounts.tournament;
    let escrow = &ctx.accounts.escrow_vault;

    require_eq!(
        tournament.creator,
        ctx.accounts.creator.key(),
        SolDuelError::Unauthorized
    );

    require!(tournament.fees_collected > 0, SolDuelError::EmptyEscrow);

    let fees = tournament.fees_collected;

    // Transfer fees from escrow to creator
    let tournament_key = tournament.key();
    let seeds = &[
        b"escrow".as_ref(),
        tournament_key.as_ref(),
        &[escrow.bump],
    ];
    let signer_seeds = &[&seeds[..]];

    let cpi_accounts = Transfer {
        from: ctx.accounts.escrow_token_account.to_account_info(),
        to: ctx.accounts.creator_token_account.to_account_info(),
        authority: ctx.accounts.escrow_vault.to_account_info(),
    };

    let cpi_program = ctx.accounts.token_program.to_account_info();
    let cpi_ctx = CpiContext::new_with_signer(cpi_program, cpi_accounts, signer_seeds);

    token::transfer(cpi_ctx, fees)?;

    emit!(FeesWithdrawnEvent {
        tournament: tournament.key(),
        creator: tournament.creator,
        amount: fees,
    });

    Ok(())
}

#[derive(Accounts)]
pub struct WithdrawFees<'info> {
    #[account(mut)]
    pub tournament: Account<'info, Tournament>,

    #[account(mut)]
    pub escrow_vault: Account<'info, EscrowVault>,

    #[account(mut)]
    pub creator: Signer<'info>,

    #[account(
        mut,
        associated_token::mint = escrow_mint,
        associated_token::authority = creator,
    )]
    pub creator_token_account: Box<Account<'info, TokenAccount>>,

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
pub struct FeesWithdrawnEvent {
    pub tournament: Pubkey,
    pub creator: Pubkey,
    pub amount: u64,
}
