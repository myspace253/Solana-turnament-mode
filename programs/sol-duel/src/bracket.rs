use anchor_lang::prelude::*;

/// Bracket structure for tournament bracket generation and tracking
#[account]
#[derive(Default)]
pub struct Bracket {
    pub bump: u8,
    pub tournament: Pubkey,
    pub round_number: u32,
    pub total_rounds: u32,
    pub matches: Vec<BracketMatch>,
    pub current_match_index: u32,
}

#[derive(Clone, AnchorSerialize, AnchorDeserialize, Debug)]
pub struct BracketMatch {
    pub match_id: u32,
    pub round: u32,
    pub player1: Option<Pubkey>,
    pub player2: Option<Pubkey>,
    pub winner: Option<Pubkey>,
    pub winner_prediction: Option<u32>,
    pub completed: bool,
}

impl BracketMatch {
    pub fn new(match_id: u32, round: u32) -> Self {
        BracketMatch {
            match_id,
            round,
            player1: None,
            player2: None,
            winner: None,
            winner_prediction: None,
            completed: false,
        }
    }
}

/// Calculate number of rounds needed for n participants
pub fn calculate_rounds(participant_count: u32) -> u32 {
    if participant_count <= 1 {
        return 0;
    }
    let mut rounds = 0;
    let mut remaining = participant_count;
    while remaining > 1 {
        remaining = (remaining + 1) / 2;
        rounds += 1;
    }
    rounds
}

/// Generate initial bracket matchups from shuffled participants
pub fn generate_bracket_matches(participant_count: u32) -> Vec<BracketMatch> {
    let mut matches = Vec::new();
    let mut match_id = 0;

    // First round: pair adjacent participants
    for i in (0..participant_count).step_by(2) {
        let match_obj = BracketMatch::new(match_id, 1);
        matches.push(match_obj);
        match_id += 1;
    }

    // Subsequent rounds
    let mut current_round = 2;
    let mut matches_in_current_round = (participant_count + 1) / 2 / 2;

    while matches_in_current_round > 0 {
        for _ in 0..matches_in_current_round {
            let match_obj = BracketMatch::new(match_id, current_round);
            matches.push(match_obj);
            match_id += 1;
        }

        current_round += 1;
        matches_in_current_round /= 2;
    }

    matches
}

#[cfg(test)]
mod tests {
    use super::*;

    #[test]
    fn test_calculate_rounds() {
        assert_eq!(calculate_rounds(1), 0);
        assert_eq!(calculate_rounds(2), 1);
        assert_eq!(calculate_rounds(4), 2);
        assert_eq!(calculate_rounds(8), 3);
        assert_eq!(calculate_rounds(16), 4);
    }

    #[test]
    fn test_generate_bracket_matches() {
        let matches = generate_bracket_matches(4);
        assert_eq!(matches.len(), 3); // 2 first round + 1 final
    }
}
