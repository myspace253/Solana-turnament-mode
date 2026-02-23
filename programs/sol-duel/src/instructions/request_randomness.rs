use anchor_lang::prelude::*;
use crate::state::{Tournament, TournamentStatus};
use crate::errors::SolDuelError;

pub fn request_randomness(ctx: Context<RequestRandomness>) -> Result<()> {
    let tournament = &mut ctx.accounts.tournament;

    require_eq!(
        tournament.status,
        TournamentStatus::Active,
        SolDuelError::InvalidTournamentStatus
    );

    require!(
        tournament.current_participants >= 2,
        SolDuelError::InsufficientParticipants
    );

    // Update tournament state to indicate randomness is being requested
    tournament.status = TournamentStatus::RandomnessRequested;
    tournament.vrf_callback_counter = 0;

    // Store request ID (placeholder - in production this would come from Switchboard VRF)
    tournament.randomness_request_id = Some([0u8; 32]);

    emit!(RandomnessRequestedEvent {
        tournament: tournament.key(),
        requested_at: Clock::get()?.unix_timestamp,
    });

    Ok(())
}

#[derive(Accounts)]
pub struct RequestRandomness<'info> {
    #[account(mut)]
    pub tournament: Account<'info, Tournament>,

    pub creator: Signer<'info>,
}

#[event]
pub struct RandomnessRequestedEvent {
    pub tournament: Pubkey,
    pub requested_at: i64,
}
