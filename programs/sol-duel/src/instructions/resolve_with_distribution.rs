use anchor_lang::prelude::*;
use crate::state::{Tournament, TournamentStatus};
use crate::errors::SolDuelError;
use crate::randomness::weighted_selection;

/// Advanced tournament resolution with detailed prize distribution
pub fn resolve_tournament_with_distribution(
    ctx: Context<ResolveTournamentWithDistribution>,
    randomness_value: [u8; 32],
    prize_percentages: Vec<u16>,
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

    require_eq!(
        prize_percentages.len() as u32,
        tournament.current_participants,
        SolDuelError::InvalidPrizeDistribution
    );

    // Validate prize percentages sum to 10000 (100%)
    let sum: u32 = prize_percentages.iter().map(|&p| p as u32).sum();
    require_eq!(sum, 10000, SolDuelError::PrizePercentageInvalid);

    // Use weighted selection based on predictions to determine winner
    let winner_rank = weighted_selection(&randomness_value, &prize_percentages.iter().map(|&x| x as u32).collect::<Vec<_>>())?;

    tournament.status = TournamentStatus::Resolved;
    tournament.winning_prediction = Some(winner_rank);
    tournament.vrf_callback_counter += 1;

    emit!(TournamentResolvedWithDistributionEvent {
        tournament: tournament.key(),
        winning_rank: winner_rank,
        total_participants: tournament.current_participants,
        total_prize_pool: tournament.available_pool,
        resolved_at: Clock::get()?.unix_timestamp,
    });

    Ok(())
}

#[derive(Accounts)]
pub struct ResolveTournamentWithDistribution<'info> {
    #[account(mut)]
    pub tournament: Account<'info, Tournament>,

    pub creator: Signer<'info>,
}

#[event]
pub struct TournamentResolvedWithDistributionEvent {
    pub tournament: Pubkey,
    pub winning_rank: u32,
    pub total_participants: u32,
    pub total_prize_pool: u64,
    pub resolved_at: i64,
}
