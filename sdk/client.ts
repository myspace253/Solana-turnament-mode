import * as anchor from "@coral-xyz/anchor";
import { Program, AnchorProvider, Wallet } from "@coral-xyz/anchor";
import {
  PublicKey,
  Connection,
  Transaction,
  TransactionInstruction,
  Keypair,
  Signer,
} from "@solana/web3.js";
import {
  createMint,
  getOrCreateAssociatedTokenAccount,
  TokenAccountNotFoundError,
  TokenInvalidAccountOwnerError,
} from "@solana/spl-token";

const IDL = {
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
          "name": "user",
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
          "name": "prediction",
          "type": "u32"
        }
      ]
    },
    {
      "name": "initTournament",
      "accounts": [
        {
          "name": "tournament",
          "isMut": true,
          "isSigner": false
        },
        {
          "name": "creator",
          "isMut": false,
          "isSigner": true
        }
      ],
      "args": []
    },
    {
      "name": "requestRandomness",
      "accounts": [
        {
          "name": "tournament",
          "isMut": true,
          "isSigner": false
        },
        {
          "name": "authority",
          "isMut": false,
          "isSigner": true
        },
        {
          "name": "switchboardFunction",
          "isMut": false,
          "isSigner": false
        },
        {
          "name": "switchboardFunctionRequest",
          "isMut": true,
          "isSigner": false
        },
        {
          "name": "switchboardFunctionRequestEscrow",
          "isMut": true,
          "isSigner": false
        },
        {
          "name": "switchboardState",
          "isMut": false,
          "isSigner": false
        },
        {
          "name": "switchboardAttestationQueue",
          "isMut": false,
          "isSigner": false
        },
        {
          "name": "switchboardAttestationProgram",
          "isMut": false,
          "isSigner": false
        },
        {
          "name": "systemProgram",
          "isMut": false,
          "isSigner": false
        }
      ],
      "args": []
    },
    {
      "name": "resolveTournament",
      "accounts": [
        {
          "name": "tournament",
          "isMut": true,
          "isSigner": false
        },
        {
          "name": "authority",
          "isMut": false,
          "isSigner": true
        }
      ],
      "args": [
        {
          "name": "randomness",
          "type": {
            "array": ["u8", 32]
          }
        }
      ]
    },
    {
      "name": "resolveWithDistribution",
      "accounts": [
        {
          "name": "tournament",
          "isMut": true,
          "isSigner": false
        },
        {
          "name": "authority",
          "isMut": false,
          "isSigner": true
        }
      ],
      "args": [
        {
          "name": "randomness",
          "type": {
            "array": ["u8", 32]
          }
        }
      ]
    },
    {
      "name": "claimPrize",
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
          "name": "user",
          "isMut": true,
          "isSigner": true
        },
        {
          "name": "systemProgram",
          "isMut": false,
          "isSigner": false
        }
      ],
      "args": []
    },
    {
      "name": "withdrawFees",
      "accounts": [
        {
          "name": "tournament",
          "isMut": true,
          "isSigner": false
        },
        {
          "name": "authority",
          "isMut": false,
          "isSigner": true
        },
        {
          "name": "feeRecipient",
          "isMut": true,
          "isSigner": false
        },
        {
          "name": "systemProgram",
          "isMut": false,
          "isSigner": false
        }
      ],
      "args": []
    },
    {
      "name": "closeTournament",
      "accounts": [
        {
          "name": "tournament",
          "isMut": true,
          "isSigner": false
        },
        {
          "name": "authority",
          "isMut": false,
          "isSigner": true
        },
        {
          "name": "feeRecipient",
          "isMut": true,
          "isSigner": false
        },
        {
          "name": "systemProgram",
          "isMut": false,
          "isSigner": false
        }
      ],
      "args": []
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
      "name": "Unauthorized",
      "msg": "Unauthorized access"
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

export interface SolDuelTournament {
  name: string;
  description: string;
  entryFee: anchor.BN;
  maxParticipants: number;
  creator: PublicKey;
  status: string;
  currentParticipants: number;
  totalPool: anchor.BN;
}

export interface SolDuelParticipant {
  tournament: PublicKey;
  user: PublicKey;
  prediction: number;
  entryFeePaid: anchor.BN;
  won: boolean;
  prizeAmount: anchor.BN;
  prizeClaimed: boolean;
}

export class SolDuelClient {
  program: Program;
  connection: Connection;
  wallet: Wallet;
  programId: PublicKey;

  constructor(connection: Connection, wallet: Wallet) {
    this.connection = connection;
    this.wallet = wallet;

    const provider = new AnchorProvider(connection, wallet, {
      commitment: "processed",
      preflightCommitment: "processed",
    });

    anchor.setProvider(provider);

    this.programId = new PublicKey(IDL.address);
    this.program = new Program(IDL as any, this.programId, provider);
  }

  // ==================== Tournament Methods ====================

  /**
   * Create a new tournament
   */
  async createTournament(
    name: string,
    description: string,
    entryFee: number,
    maxParticipants: number,
  ): Promise<PublicKey> {
    const [tournamentPda] = await PublicKey.findProgramAddress(
      [Buffer.from("tournament"), this.wallet.publicKey.toBuffer()],
      this.programId,
    );

    const tx = await this.program.methods
      .createTournament(name, description, new anchor.BN(entryFee), maxParticipants)
      .accounts({
        tournament: tournamentPda,
        creator: this.wallet.publicKey,
        systemProgram: anchor.web3.SystemProgram.programId,
      })
      .rpc();

    console.log(`✅ Tournament created: ${tournamentPda.toString()}`);
    return tournamentPda;
  }

  /**
   * Get tournament data
   */
  async getTournament(tournamentPda: PublicKey): Promise<SolDuelTournament> {
    const tournament = await this.program.account.tournament.fetch(tournamentPda);
    return {
      name: tournament.name,
      description: tournament.description,
      entryFee: tournament.entryFee,
      maxParticipants: tournament.maxParticipants,
      creator: tournament.creator,
      status: this.formatStatus(tournament.status),
      currentParticipants: tournament.currentParticipants,
      totalPool: tournament.totalPool,
    };
  }

  /**
   * List all tournaments created by a specific user
   */
  async getUserTournaments(creator: PublicKey): Promise<PublicKey[]> {
    const tournaments = await this.program.account.tournament.all([
      {
        memcmp: {
          offset: 40, // creator is at offset 40 in Tournament struct
          bytes: creator.toBase58(),
        },
      },
    ]);

    return tournaments.map((t) => t.publicKey);
  }

  /**
   * Get all tournaments
   */
  async getAllTournaments(): Promise<{ publicKey: PublicKey; account: SolDuelTournament }[]> {
    const tournaments = await this.program.account.tournament.all();

    return tournaments.map((t) => ({
      publicKey: t.publicKey,
      account: {
        name: t.account.name,
        description: t.account.description,
        entryFee: t.account.entryFee,
        maxParticipants: t.account.maxParticipants,
        creator: t.account.creator,
        status: this.formatStatus(t.account.status),
        currentParticipants: t.account.currentParticipants,
        totalPool: t.account.totalPool,
      },
    }));
  }

  // ==================== Participant Methods ====================

  /**
   * Register participant for a tournament
   */
  async registerParticipant(
    tournamentPda: PublicKey,
    entryTokenMint: PublicKey,
    prediction: number,
  ): Promise<PublicKey> {
    const tournament = await this.getTournament(tournamentPda);

    // Get or create token accounts
    const userTokenAccount = await getOrCreateAssociatedTokenAccount(
      this.connection,
      this.wallet.payer,
      entryTokenMint,
      this.wallet.publicKey,
    );

    const [escrowPda] = await PublicKey.findProgramAddress(
      [Buffer.from("escrow"), tournamentPda.toBuffer()],
      this.programId,
    );

    const escrowTokenAccount = await getOrCreateAssociatedTokenAccount(
      this.connection,
      this.wallet.payer,
      entryTokenMint,
      escrowPda,
    );

    const [participantPda] = await PublicKey.findProgramAddress(
      [
        Buffer.from("participant"),
        tournamentPda.toBuffer(),
        this.wallet.publicKey.toBuffer(),
      ],
      this.programId,
    );

    const tx = await this.program.methods
      .registerParticipant(new anchor.BN(prediction))
      .accounts({
        tournament: tournamentPda,
        participant: participantPda,
        escrowVault: escrowPda,
        user: this.wallet.publicKey,
        userTokenAccount: userTokenAccount.address,
        escrowTokenAccount: escrowTokenAccount.address,
        escrowMint: entryTokenMint,
        tokenProgram: anchor.utils.token.TOKEN_PROGRAM_ID,
        systemProgram: anchor.web3.SystemProgram.programId,
      })
      .rpc();

    console.log(`✅ Registered for tournament: ${participantPda.toString()}`);
    return participantPda;
  }

  /**
   * Get participant data
   */
  async getParticipant(participantPda: PublicKey): Promise<SolDuelParticipant> {
    const participant = await this.program.account.participant.fetch(
      participantPda,
    );
    return {
      tournament: participant.tournament,
      user: participant.user,
      prediction: participant.prediction,
      entryFeePaid: participant.entryFeePaid,
      won: participant.won,
      prizeAmount: participant.prizeAmount,
      prizeClaimed: participant.prizeClaimed,
    };
  }

  /**
   * Get all participants in a tournament
   */
  async getTournamentParticipants(
    tournamentPda: PublicKey,
  ): Promise<SolDuelParticipant[]> {
    const participants = await this.program.account.participant.all([
      {
        memcmp: {
          offset: 8, // tournament is at offset 8 in Participant struct
          bytes: tournamentPda.toBase58(),
        },
      },
    ]);

    return participants.map((p) => ({
      tournament: p.account.tournament,
      user: p.account.user,
      prediction: p.account.prediction,
      entryFeePaid: p.account.entryFeePaid,
      won: p.account.won,
      prizeAmount: p.account.prizeAmount,
      prizeClaimed: p.account.prizeClaimed,
    }));
  }

  // ==================== Tournament Management ====================

  /**
   * Request randomness for tournament resolution
   */
  async requestRandomness(tournamentPda: PublicKey): Promise<string> {
    const tx = await this.program.methods
      .requestRandomness()
      .accounts({
        tournament: tournamentPda,
        creator: this.wallet.publicKey,
      })
      .rpc();

    console.log(`✅ Randomness requested for tournament: ${tournamentPda.toString()}`);
    return tx;
  }

  /**
   * Resolve tournament with randomness value
   */
  async resolveTournament(
    tournamentPda: PublicKey,
    randomnessValue: number[],
  ): Promise<string> {
    const tx = await this.program.methods
      .resolveTournament(randomnessValue)
      .accounts({
        tournament: tournamentPda,
        creator: this.wallet.publicKey,
      })
      .rpc();

    console.log(`✅ Tournament resolved: ${tournamentPda.toString()}`);
    return tx;
  }

  /**
   * Claim prize for winning participant
   */
  async claimPrize(
    tournamentPda: PublicKey,
    participantPda: PublicKey,
    entryTokenMint: PublicKey,
  ): Promise<string> {
    const [escrowPda] = await PublicKey.findProgramAddress(
      [Buffer.from("escrow"), tournamentPda.toBuffer()],
      this.programId,
    );

    const userTokenAccount = await getOrCreateAssociatedTokenAccount(
      this.connection,
      this.wallet.payer,
      entryTokenMint,
      this.wallet.publicKey,
    );

    const escrowTokenAccount = await getOrCreateAssociatedTokenAccount(
      this.connection,
      this.wallet.payer,
      entryTokenMint,
      escrowPda,
    );

    const tx = await this.program.methods
      .claimPrize()
      .accounts({
        tournament: tournamentPda,
        participant: participantPda,
        escrowVault: escrowPda,
        user: this.wallet.publicKey,
        userTokenAccount: userTokenAccount.address,
        escrowTokenAccount: escrowTokenAccount.address,
        escrowMint: entryTokenMint,
        tokenProgram: anchor.utils.token.TOKEN_PROGRAM_ID,
        systemProgram: anchor.web3.SystemProgram.programId,
      })
      .rpc();

    console.log(`✅ Prize claimed: ${participantPda.toString()}`);
    return tx;
  }

  /**
   * Withdraw fees from tournament (creator only)
   */
  async withdrawFees(
    tournamentPda: PublicKey,
    entryTokenMint: PublicKey,
  ): Promise<string> {
    const [escrowPda] = await PublicKey.findProgramAddress(
      [Buffer.from("escrow"), tournamentPda.toBuffer()],
      this.programId,
    );

    const creatorTokenAccount = await getOrCreateAssociatedTokenAccount(
      this.connection,
      this.wallet.payer,
      entryTokenMint,
      this.wallet.publicKey,
    );

    const escrowTokenAccount = await getOrCreateAssociatedTokenAccount(
      this.connection,
      this.wallet.payer,
      entryTokenMint,
      escrowPda,
    );

    const tx = await this.program.methods
      .withdrawFees()
      .accounts({
        tournament: tournamentPda,
        escrowVault: escrowPda,
        creator: this.wallet.publicKey,
        creatorTokenAccount: creatorTokenAccount.address,
        escrowTokenAccount: escrowTokenAccount.address,
        escrowMint: entryTokenMint,
        tokenProgram: anchor.utils.token.TOKEN_PROGRAM_ID,
        systemProgram: anchor.web3.SystemProgram.programId,
      })
      .rpc();

    console.log(`✅ Fees withdrawn from tournament: ${tournamentPda.toString()}`);
    return tx;
  }

  /**
   * Close tournament (creator only)
   */
  async closeTournament(tournamentPda: PublicKey): Promise<string> {
    const tx = await this.program.methods
      .closeTournament()
      .accounts({
        tournament: tournamentPda,
        creator: this.wallet.publicKey,
      })
      .rpc();

    console.log(`✅ Tournament closed: ${tournamentPda.toString()}`);
    return tx;
  }

  // ==================== Utility Methods ====================

  private formatStatus(status: any): string {
    if (status.initialized) return "Initialized";
    if (status.active) return "Active";
    if (status.randomnessRequested) return "Randomness Requested";
    if (status.resolving) return "Resolving";
    if (status.resolved) return "Resolved";
    if (status.closed) return "Closed";
    return "Unknown";
  }

  /**
   * Get program events (requires event listener setup)
   */
  onTournamentCreated(callback: (event: any) => void) {
    this.program.addEventListener("TournamentCreatedEvent", callback);
  }

  onParticipantRegistered(callback: (event: any) => void) {
    this.program.addEventListener("ParticipantRegisteredEvent", callback);
  }

  onTournamentResolved(callback: (event: any) => void) {
    this.program.addEventListener("TournamentResolvedEvent", callback);
  }

  onPrizeClaimed(callback: (event: any) => void) {
    this.program.addEventListener("PrizeClaimedEvent", callback);
  }

  /**
   * Close all event listeners
   */
  removeAllListeners() {
    this.program.removeAllListeners();
  }
}

export default SolDuelClient;
