import * as anchor from "@coral-xyz/anchor";
import { Program } from "@coral-xyz/anchor";
import { AnchorDeclareProgramExample } from "../target/types/anchor_declare_program_example";


import {
  createMint,
  getAssociatedTokenAddress,
  getOrCreateAssociatedTokenAccount,
  mintTo,
  TOKEN_PROGRAM_ID,
  ASSOCIATED_TOKEN_PROGRAM_ID
} from "@solana/spl-token";
import { assert } from "chai";

describe("anchor_declare_program_example", () => {
  // Configure the client to use the local cluster.
  anchor.setProvider(anchor.AnchorProvider.env());

  const ORDERBOOK_PROGRAM_ID = new anchor.web3.PublicKey("AtB8TJoE6YShYh7RdiroVTakjGBbKiMNC5Hn948Y5Pv7");

  const program = anchor.workspace.anchorDeclareProgramExample as Program<AnchorDeclareProgramExample>;

  const buyerOrderSeed = 1;
  const buyer: anchor.web3.Keypair = anchor.web3.Keypair.generate();

  const mint_authority: anchor.web3.Keypair = anchor.web3.Keypair.generate();

  let buyerTokenMint;
  let buyerTokenAta;
  let buyerAcceptingMint;
  let vault;
  let buyerOrderPda;

  before(async () => {
    const provider = anchor.getProvider();
    const connection = provider.connection;

    const latestBlockHash = await connection.getLatestBlockhash();

    let payload = {
      signature: await connection.requestAirdrop(buyer.publicKey, 1000000000),
      blockhash: latestBlockHash.blockhash,
      lastValidBlockHeight: latestBlockHash.lastValidBlockHeight
    };

    await connection.confirmTransaction(
      payload,
      "confirmed"
    );

    payload = {
      signature: await connection.requestAirdrop(mint_authority.publicKey, 1000000000),
      blockhash: latestBlockHash.blockhash,
      lastValidBlockHeight: latestBlockHash.lastValidBlockHeight
    };

    await connection.confirmTransaction(
      payload,
      "confirmed"
    );

    buyerTokenMint = await createMint(
      connection,
      mint_authority,
      mint_authority.publicKey,
      null,
      6
    );

    buyerAcceptingMint = await createMint(
      connection,
      mint_authority,
      mint_authority.publicKey,
      null,
      6
    );

    buyerTokenAta = await getOrCreateAssociatedTokenAccount(
      connection,
      buyer,
      buyerTokenMint,
      buyer.publicKey
    );

    await mintTo(
      connection,
      mint_authority,
      buyerTokenMint,
      buyerTokenAta.address,
      mint_authority,
      10_000 * 10 ** 6
    );

    buyerOrderPda = anchor.web3.PublicKey.findProgramAddressSync(
      [
        Buffer.from("order"),
        buyer.publicKey.toBuffer(),
        buyerTokenMint.toBuffer(),
        Buffer.from([buyerOrderSeed])
      ],
      ORDERBOOK_PROGRAM_ID // anchor order book program id
    )[0];

    vault = await getAssociatedTokenAddress(buyerTokenMint, buyerOrderPda, true);
  });

  it("place a buy order", async () => {
    let token_to_sell = new anchor.BN(5 * 10 ** 6);
    let token_to_accept = new anchor.BN(10 * 10 ** 6);

    const tx = await program.methods.createBuyOrder(buyerOrderSeed, token_to_sell, token_to_accept).accountsPartial(
      {
        signer: buyer.publicKey,
        listedTokenMint: buyerTokenMint,
        acceptingTokenMint: buyerAcceptingMint,
        creatorListedTokenAta: buyerTokenAta.address,
        vault,
        order: buyerOrderPda,
        tokenProgram: TOKEN_PROGRAM_ID,
        systemProgram: anchor.web3.SystemProgram.programId,
        associatedTokenProgram: ASSOCIATED_TOKEN_PROGRAM_ID
      }
    ).signers([buyer]).rpc();

    let orderAccountInfo = await anchor.getProvider().connection.getAccountInfo(buyerOrderPda);

    if (orderAccountInfo) {
      assert.isNotNull(orderAccountInfo.data, "Order account should have data");
      assert.isTrue(orderAccountInfo.data.length > 0, "Order account data should not be empty");

      assert.equal(
        orderAccountInfo.owner.toString(),
        ORDERBOOK_PROGRAM_ID.toString(),
        "Order account should be owned by the orderbook program"
      );

      // first 32 bytes must be of signers
      const signerFromData = new anchor.web3.PublicKey(orderAccountInfo.data.slice(8, 40));

      assert.deepEqual(
        signerFromData.toString(),
        buyer.publicKey.toString(),
        "First 32 bytes after discriminator should match the signer's public key"
      );

      // anchor dis + 32 + 32 + 8 + 8 + 32 + 8 + 1 + 1 + 1 + 1
      assert.isTrue(orderAccountInfo.data.length == 132, "Order PDA should have exact data len");

      assert.isFalse(orderAccountInfo.data.length == 131, "Order PDA should have invalid data len");

    } else {
      assert.fail("Order account should exist but was not found");
    }

  });
});

