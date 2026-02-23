use crate::errors::SolDuelError;
use anchor_lang::prelude::*;

pub fn validate_prize_distribution(prizes: &[u16]) -> Result<()> {
    let sum: u32 = prizes.iter().map(|&p| p as u32).sum();
    require_eq!(sum, 10000, SolDuelError::PrizePercentageInvalid);
    Ok(())
}

pub fn calculate_prize(total_pool: u64, percentage: u16) -> Result<u64> {
    (total_pool as u128)
        .checked_mul(percentage as u128)
        .and_then(|v| u64::try_from(v / 10000).ok())
        .ok_or(SolDuelError::ArithmeticOverflow.into())
}

pub fn get_winner_index(randomness: &[u8; 32], participant_count: u32) -> u32 {
    if participant_count == 0 {
        return 0;
    }

    let mut hash = [0u8; 4];
    hash.copy_from_slice(&randomness[0..4]);
    let seed = u32::from_le_bytes(hash);
    seed % participant_count
}

pub fn seed_tournament_pda(tournament_pubkey: &Pubkey, bump: u8) -> [u8; 32] {
    let mut seed = [0u8; 32];
    seed[0..32].copy_from_slice(&tournament_pubkey.to_bytes()[0..32]);
    seed
}
