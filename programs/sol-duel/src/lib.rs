use anchor_lang::prelude::*;
// use anchor_spl::token::{self, Token, TokenAccount, Transfer};

declare_id!("FN1eSe2C4LBPxzTWcsYLGczKQS3BDZk3dJwJHfVjL3DM");

pub mod instructions;
pub mod state;
pub mod errors;
pub mod utils;
// pub mod vrf;
pub mod randomness;
pub mod bracket;

use instructions::*;
// use vrf::*;

#[program]
pub mod sol_duel {
    use super::*;

    pub fn init_tournament(
        ctx: Context<InitTournament>,
        name: String,
        description: String,
        entry_fee: u64,
        max_participants: u32,
        prize_pool_total: u64,
        prize_distribution: Vec<u16>,
    ) -> Result<()> {
        instructions::init_tournament(
            ctx,
            name,
            description,
            entry_fee,
            max_participants,
            prize_pool_total,
            prize_distribution,
        )
    }

    pub fn create_tournament(
        ctx: Context<CreateTournament>,
        name: String,
        description: String,
        entry_fee: u64,
        max_participants: u32,
    ) -> Result<()> {
        instructions::create_tournament(ctx, name, description, entry_fee, max_participants)
    }

    pub fn register_participant(
        ctx: Context<RegisterParticipant>,
        prediction: u32,
    ) -> Result<()> {
        instructions::register_participant(ctx, prediction)
    }

    pub fn request_randomness(
        ctx: Context<RequestRandomness>,
    ) -> Result<()> {
        instructions::request_randomness(ctx)
    }

    pub fn resolve_tournament(
        ctx: Context<ResolveTournament>,
        randomness_value: [u8; 32],
    ) -> Result<()> {
        instructions::resolve_tournament(ctx, randomness_value)
    }

    pub fn resolve_tournament_with_distribution(
        ctx: Context<ResolveTournamentWithDistribution>,
        randomness_value: [u8; 32],
        prize_percentages: Vec<u16>,
    ) -> Result<()> {
        instructions::resolve_tournament_with_distribution(ctx, randomness_value, prize_percentages)
    }

    pub fn claim_prize(
        ctx: Context<ClaimPrize>,
    ) -> Result<()> {
        instructions::claim_prize(ctx)
    }

    pub fn withdraw_fees(
        ctx: Context<WithdrawFees>,
    ) -> Result<()> {
        instructions::withdraw_fees(ctx)
    }

    pub fn close_tournament(
        ctx: Context<CloseTournament>,
    ) -> Result<()> {
        instructions::close_tournament(ctx)
    }

    // pub fn vrf_callback(
    //     ctx: Context<VrfCallback>,
    //     params: Vec<u8>,
    // ) -> Result<()> {
    //     vrf::vrf_callback(ctx, params)
    // }
}
