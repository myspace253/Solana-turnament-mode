import { Idl } from "@coral-xyz/anchor";

const IDL: Idl = {
  "version": "0.1.0",
  "name": "sol_duel",
  "instructions": [
    {
      "name": "createTournament",
      "accounts": [
        {
          "name": "tournament",
          "isMut": true,
          "isSigner": false
        },
        {
          "name": "creator",
          "isMut": true,
          "isSigner": true
        },
        {
          "name": "systemProgram",
          "isMut": false,
          "isSigner": false
        }
      ],
      "args": [
        {
          "name": "name",
          "type": "string"
        },
        {
          "name": "description",
          "type": "string"
        },
        {
          "name": "entryFee",
          "type": "u64"
        },
        {
          "name": "maxParticipants",
          "type": "u32"
        }
      ]
    },
    {
      "name": "registerParticipant",
      "accounts": [
        {
          "name": "tournament",
          "isMut": true,
          "isSigner": false
        },
        {
          "name": "participant",
          "isMut": true,
          "isSigner": false
        },
        {
          "name": "escrowVault",
          "isMut": true,
          "isSigner": false
        },
        {
          "name": "user",
          "isMut": true,
          "isSigner": true
        },
        {
          "name": "userTokenAccount",
          "isMut": true,
          "isSigner": false
        },
        {
          "name": "escrowTokenAccount",
          "isMut": true,
          "isSigner": false
        },
        {
          "name": "escrowMint",
          "isMut": false,
          "isSigner": false
        },
        {
          "name": "tokenProgram",
          "isMut": false,
          "isSigner": false
        },
        {
          "name": "systemProgram",
          "isMut": false,
          "isSigner": false
        }
      ],
      "args": [
        {
          "name": "prediction",
          "type": "u32"
        }
      ]
    }
  ],
  "accounts": [
    {
      "name": "Tournament",
      "type": {
        "kind": "struct",
        "fields": [
          {
            "name": "bump",
            "type": "u8"
          },
          {
            "name": "creator",
            "type": "publicKey"
          },
          {
            "name": "name",
            "type": "string"
          },
          {
            "name": "description",
            "type": "string"
          },
          {
            "name": "createdAt",
            "type": "i64"
          },
          {
            "name": "status",
            "type": {
              "defined": "TournamentStatus"
            }
          },
          {
            "name": "entryFee",
            "type": "u64"
          },
          {
            "name": "maxParticipants",
            "type": "u32"
          },
          {
            "name": "currentParticipants",
            "type": "u32"
          },
          {
            "name": "totalPool",
            "type": "u64"
          },
          {
            "name": "availablePool",
            "type": "u64"
          },
          {
            "name": "feesCollected",
            "type": "u64"
          },
          {
            "name": "winner",
            "type": {
              "option": "publicKey"
            }
          },
          {
            "name": "winningPrediction",
            "type": {
              "option": "u32"
            }
          },
          {
            "name": "randomnessRequestId",
            "type": {
              "option": {
                "array": ["u8", 32]
              }
            }
          },
          {
            "name": "vrfCallbackCounter",
            "type": "u64"
          }
        ]
      }
    },
    {
      "name": "Participant",
      "type": {
        "kind": "struct",
        "fields": [
          {
            "name": "bump",
            "type": "u8"
          },
          {
            "name": "tournament",
            "type": "publicKey"
          },
          {
            "name": "user",
            "type": "publicKey"
          },
          {
            "name": "prediction",
            "type": "u32"
          },
          {
            "name": "entryFeePaid",
            "type": "u64"
          },
          {
            "name": "registeredAt",
            "type": "i64"
          },
          {
            "name": "won",
            "type": "bool"
          },
          {
            "name": "prizeAmount",
            "type": "u64"
          },
          {
            "name": "prizeClaimed",
            "type": "bool"
          }
        ]
      }
    }
  ],
  "types": [
    {
      "name": "TournamentStatus",
      "type": {
        "kind": "enum",
        "variants": [
          {
            "name": "Initialized"
          },
          {
            "name": "Active"
          },
          {
            "name": "RandomnessRequested"
          },
          {
            "name": "Resolving"
          },
          {
            "name": "Resolved"
          },
          {
            "name": "Closed"
          }
        ]
      }
    }
  ],
  "events": [
    {
      "name": "TournamentCreatedEvent",
      "fields": [
        {
          "name": "tournament",
          "type": "publicKey",
          "index": false
        },
        {
          "name": "creator",
          "type": "publicKey",
          "index": false
        },
        {
          "name": "name",
          "type": "string",
          "index": false
        }
      ]
    },
    {
      "name": "ParticipantRegisteredEvent",
      "fields": [
        {
          "name": "tournament",
          "type": "publicKey",
          "index": false
        },
        {
          "name": "participant",
          "type": "publicKey",
          "index": false
        },
        {
          "name": "prediction",
          "type": "u32",
          "index": false
        }
      ]
    }
  ],
  "errors": [
    {
      "code": 6000,
      "name": "TournamentNotActive",
      "msg": "Tournament is not active"
    },
    {
      "code": 6001,
      "name": "TournamentFull",
      "msg": "Tournament is full"
    },
    {
      "code": 6002,
      "name": "AlreadyRegistered",
      "msg": "User already registered for this tournament"
    }
  ],
  "address": "FN1eSe2C4LBPxzTWcsYLGczKQS3BDZk3dJwJHfVjL3DM"
};

export default IDL;