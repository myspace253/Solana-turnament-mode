use anchor_lang::prelude::*;

use crate::state::{Tournament, TournamentStatus};
use crate::errors::SolDuelError;

pub fn close_tournament(ctx: Context<CloseTournament>) -> Result<()> {
    let tournament = &mut ctx.accounts.tournament;

    require_eq!(
        tournament.creator,
        ctx.accounts.creator.key(),
        SolDuelError::Unauthorized
    );

    require!(
        tournament.status == TournamentStatus::Resolved
            || tournament.status == TournamentStatus::Initialized,
        SolDuelError::CannotCloseTournament
    );

    tournament.status = TournamentStatus::Closed;

    emit!(TournamentClosedEvent {
        tournament: tournament.key(),
        closed_at: Clock::get()?.unix_timestamp,
    });

    Ok(())
}

#[derive(Accounts)]
pub struct CloseTournament<'info> {
    #[account(mut)]
    pub tournament: Account<'info, Tournament>,

    pub creator: Signer<'info>,
}

#[event]
pub struct TournamentClosedEvent {
    pub tournament: Pubkey,
    pub closed_at: i64,
}
