use anchor_lang::prelude::*;

declare_id!("NPwsuA8TfS7PJ2GCeGyJBxTpnbcQQnwC7nvG7DJxjYf");

declare_program!(anchor_orderbook);
use anchor_orderbook::{
    accounts::Order,
    cpi::{self, accounts::PlaceOrder},
    program::AnchorOrderbook,
};
use anchor_spl::{
    associated_token::AssociatedToken,
    token_interface::{Mint, TokenAccount, TokenInterface},
};

#[program]
pub mod anchor_declare_program_example {
    use crate::anchor_orderbook::types::OrderType;

    use super::*;

    pub fn create_buy_order(
        ctx: Context<CreateOrder>,
        seed: u8,
        listed_token_amount: u64,
        listed_token_price: u64,
    ) -> Result<()> {
        let cpi_ctx = CpiContext::new(
            ctx.accounts.orderbook_program.to_account_info(),
            PlaceOrder {
                creator: ctx.accounts.signer.to_account_info(),
                order: ctx.accounts.order.to_account_info(),
                listed_token_mint: ctx.accounts.listed_token_mint.to_account_info(),
                accepting_token_mint: ctx.accounts.accepting_token_mint.to_account_info(),
                creator_listed_token_ata: ctx.accounts.creator_listed_token_ata.to_account_info(),
                vault: ctx.accounts.vault.to_account_info(),
                system_program: ctx.accounts.system_program.to_account_info(),
                token_program: ctx.accounts.token_program.to_account_info(),
                associated_token_program: ctx.accounts.associated_token_program.to_account_info(),
            },
        );
        cpi::place_order(
            cpi_ctx,
            seed,
            listed_token_amount,
            listed_token_price,
            OrderType::Buy,
        )?;
        Ok(())
    }
}

#[derive(Accounts)]
pub struct CreateOrder<'info> {
    #[account(mut)]
    pub signer: Signer<'info>,
    #[account(mut)]
    /// CHECK: Unchecked account
    pub order: UncheckedAccount<'info>,

    listed_token_mint: InterfaceAccount<'info, Mint>,
    accepting_token_mint: InterfaceAccount<'info, Mint>,

    #[account(mut)]
    /// CHECK: Unchecked account
    pub vault: UncheckedAccount<'info>,

    #[account(
        mut,
        associated_token::mint = listed_token_mint,
        associated_token::authority = signer,
    )]
    pub creator_listed_token_ata: InterfaceAccount<'info, TokenAccount>,

    pub system_program: Program<'info, System>,
    pub token_program: Interface<'info, TokenInterface>,
    pub associated_token_program: Program<'info, AssociatedToken>,
    pub orderbook_program: Program<'info, AnchorOrderbook>,
}
