use anchor_lang::prelude::*;
use switchboard_v2::OracleQueue;

use crate::state::Tournament;
use crate::errors::SolDuelError;

/// Callback instruction from Switchboard VRF
/// This gets invoked by the Switchboard oracle when randomness is available
pub fn vrf_callback(ctx: Context<VrfCallback>, _params: Vec<u8>) -> Result<()> {
    let switchboard_program = ctx.accounts.switchboard_program.to_account_info();

    // Verify the switchboard program
    require_keys_eq!(
        switchboard_program.key(),
        switchboard_v2::ID,
        SolDuelError::InvalidRandomnessCallback
    );

    let tournament = &mut ctx.accounts.tournament;

    // Update VRF callback counter (can be used to track multiple callbacks)
    tournament.vrf_callback_counter += 1;

    emit!(VrfCallbackEvent {
        tournament: tournament.key(),
        callback_counter: tournament.vrf_callback_counter,
    });

    Ok(())
}

#[derive(Accounts)]
pub struct VrfCallback<'info> {
    #[account(mut)]
    pub tournament: Account<'info, Tournament>,

    /// The Switchboard Oracle Queue that initiated this callback
    pub oracle_queue: Account<'info, OracleQueue>,

    /// The Switchboard program itself
    pub switchboard_program: AccountInfo<'info>,

    /// Authority to perform the callback
    pub authority: Signer<'info>,
}

#[event]
pub struct VrfCallbackEvent {
    pub tournament: Pubkey,
    pub callback_counter: u64,
}
