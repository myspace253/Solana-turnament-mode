use anchor_lang::prelude::*;

#[error_code]
pub enum SolDuelError {
    #[msg("Tournament is not in the correct state for this operation")]
    InvalidTournamentStatus,

    #[msg("Maximum participants reached")]
    TournamentFull,

    #[msg("User is already registered for this tournament")]
    AlreadyRegistered,

    #[msg("User has not registered for this tournament")]
    NotRegistered,

    #[msg("Prize has already been claimed")]
    PrizeAlreadyClaimed,

    #[msg("User did not win this tournament")]
    NotWinner,

    #[msg("Invalid prize distribution")]
    InvalidPrizeDistribution,

    #[msg("Prize distribution percentages must sum to 100")]
    PrizePercentageInvalid,

    #[msg("Tournament must have at least 2 participants")]
    InsufficientParticipants,

    #[msg("VRF randomness not available yet")]
    RandomnessNotAvailable,

    #[msg("Invalid randomness callback")]
    InvalidRandomnessCallback,

    #[msg("Escrow vault is empty")]
    EmptyEscrow,

    #[msg("Tournament cannot be closed while active")]
    CannotCloseTournament,

    #[msg("Unauthorized access")]
    Unauthorized,

    #[msg("Arithmetic overflow")]
    ArithmeticOverflow,

    #[msg("Invalid entry fee")]
    InvalidEntryFee,

    #[msg("Invalid max participants")]
    InvalidMaxParticipants,

    #[msg("Tournament name too long")]
    NameTooLong,

    #[msg("Tournament description too long")]
    DescriptionTooLong,
}
