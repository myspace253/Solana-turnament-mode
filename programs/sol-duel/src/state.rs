use anchor_lang::prelude::*;

#[account]
#[derive(Default)]
pub struct Tournament {
    pub bump: u8,
    pub creator: Pubkey,
    pub name: String,
    pub description: String,
    pub created_at: i64,
    pub status: TournamentStatus,
    pub entry_fee: u64,
    pub max_participants: u32,
    pub current_participants: u32,
    pub total_pool: u64,
    pub available_pool: u64,
    pub fees_collected: u64,
    pub winner: Option<Pubkey>,
    pub winning_prediction: Option<u32>,
    pub randomness_request_id: Option<[u8; 32]>,
    pub vrf_callback_counter: u64,
}

#[account]
#[derive(Default)]
pub struct Participant {
    pub bump: u8,
    pub tournament: Pubkey,
    pub user: Pubkey,
    pub prediction: u32,
    pub entry_fee_paid: u64,
    pub registered_at: i64,
    pub won: bool,
    pub prize_amount: u64,
    pub prize_claimed: bool,
}

#[account]
#[derive(Default)]
pub struct EscrowVault {
    pub bump: u8,
    pub tournament: Pubkey,
    pub total_amount: u64,
    pub released_for_distribution: bool,
}

#[derive(Clone, Copy, PartialEq, Eq, AnchorSerialize, AnchorDeserialize, Debug)]
pub enum TournamentStatus {
    Initialized,
    Active,
    RandomnessRequested,
    Resolving,
    Resolved,
    Closed,
}

impl std::fmt::Display for TournamentStatus {
    fn fmt(&self, f: &mut std::fmt::Formatter<'_>) -> std::fmt::Result {
        match self {
            TournamentStatus::Initialized => write!(f, "Initialized"),
            TournamentStatus::Active => write!(f, "Active"),
            TournamentStatus::RandomnessRequested => write!(f, "RandomnessRequested"),
            TournamentStatus::Resolving => write!(f, "Resolving"),
            TournamentStatus::Resolved => write!(f, "Resolved"),
            TournamentStatus::Closed => write!(f, "Closed"),
        }
    }
}

impl Default for TournamentStatus {
    fn default() -> Self {
        TournamentStatus::Initialized
    }
}

#[derive(Clone, AnchorSerialize, AnchorDeserialize)]
pub struct PrizeDistribution {
    pub rank: u32,
    pub percentage: u16,
}
