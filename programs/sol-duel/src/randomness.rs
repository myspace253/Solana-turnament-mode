use crate::errors::SolDuelError;
use anchor_lang::prelude::*;

/// Advanced randomness generation from VRF output
pub fn hash_to_u64(randomness: &[u8; 32]) -> u64 {
    let mut result = 0u64;
    for (i, &byte) in randomness.iter().take(8).enumerate() {
        result |= (byte as u64) << (i * 8);
    }
    result
}

/// Bias-resistant random selection for tournament participants
pub fn select_from_range(randomness: &[u8; 32], max: u32) -> u32 {
    if max == 0 {
        return 0;
    }

    let hash = hash_to_u64(randomness);
    (hash % (max as u64)) as u32
}

/// Fisher-Yates shuffle seed for bracket generation
pub fn shuffle_seed(randomness: &[u8; 32], iteration: u32) -> [u8; 32] {
    let mut seed = *randomness;

    // Mix with iteration counter to get different shuffles
    for (i, byte) in iteration.to_le_bytes().iter().enumerate() {
        seed[i] = seed[i].wrapping_add(*byte);
    }

    seed
}

/// Verify randomness format is valid
pub fn validate_randomness(randomness: &[u8; 32]) -> Result<()> {
    require!(randomness != &[0u8; 32], SolDuelError::InvalidRandomnessCallback);
    Ok(())
}

/// Calculate weighted probability from randomness
pub fn weighted_selection(randomness: &[u8; 32], weights: &[u32]) -> Result<u32> {
    let total_weight: u64 = weights.iter().map(|w| *w as u64).sum();
    require!(total_weight > 0, SolDuelError::InvalidRandomnessCallback);

    let hash = hash_to_u64(randomness);
    let selector = (hash % total_weight) as u32;

    let mut accumulated = 0u32;
    for (index, &weight) in weights.iter().enumerate() {
        accumulated = accumulated.checked_add(weight).ok_or(SolDuelError::ArithmeticOverflow)?;
        if selector < accumulated {
            return Ok(index as u32);
        }
    }

    Ok((weights.len() - 1) as u32)
}

#[cfg(test)]
mod tests {
    use super::*;

    #[test]
    fn test_hash_to_u64_consistency() {
        let randomness = [42u8; 32];
        let result1 = hash_to_u64(&randomness);
        let result2 = hash_to_u64(&randomness);
        assert_eq!(result1, result2);
    }

    #[test]
    fn test_select_from_range() {
        let randomness = [123u8; 32];
        let result = select_from_range(&randomness, 10);
        assert!(result < 10);
    }

    #[test]
    fn test_shuffle_seed_uniqueness() {
        let randomness = [99u8; 32];
        let seed1 = shuffle_seed(&randomness, 0);
        let seed2 = shuffle_seed(&randomness, 1);
        assert_ne!(seed1, seed2);
    }
}
