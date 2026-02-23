use anchor_lang::prelude::*;
use crate::state::{Tournament, TournamentStatus};
use crate::errors::SolDuelError;
use crate::utils::get_winner_index;

pub fn resolve_tournament(
    ctx: Context<ResolveTournament>,
    randomness_value: [u8; 32],
) -> Result<()> {
    let tournament = &mut ctx.accounts.tournament;

    require_eq!(
        tournament.status,
        TournamentStatus::RandomnessRequested,
        SolDuelError::InvalidTournamentStatus
    );

    require!(
        tournament.current_participants >= 2,
        SolDuelError::InsufficientParticipants
    );

    // Use randomness to determine winner
    let winner_index = get_winner_index(&randomness_value, tournament.current_participants);

    tournament.status = TournamentStatus::Resolved;
    tournament.winning_prediction = Some(winner_index);
    tournament.vrf_callback_counter += 1;

    emit!(TournamentResolvedEvent {
        tournament: tournament.key(),
        winning_prediction: winner_index,
        total_participants: tournament.current_participants,
        resolved_at: Clock::get()?.unix_timestamp,
    });

    Ok(())
}

#[derive(Accounts)]
pub struct ResolveTournament<'info> {
    #[account(mut)]
    pub tournament: Account<'info, Tournament>,

    pub creator: Signer<'info>,
}

#[event]
pub struct TournamentResolvedEvent {
    pub tournament: Pubkey,
    pub winning_prediction: u32,
    pub total_participants: u32,
    pub resolved_at: i64,
}
