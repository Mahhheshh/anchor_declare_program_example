# Anchor `declare_program!` Macro Learning Example

This project demonstrates how to use the `declare_program!` macro in Anchor to enable Cross-Program Invocation (CPI) calls to external Solana programs. It's a practical learning example that shows how to interact with an external orderbook program.

## 🎯 Project Overview

This example uses the [anchor-orderbook](https://github.com/Mahhheshh/anchor-orderbook) program to demonstrate:

- How to declare an external program using `declare_program!`
- How to import types and instructions from the external program
- How to make CPI calls to place buy orders on the orderbook
- How to structure accounts for cross-program invocations

## 🔧 Key Components

### Main Program (`lib.rs`)

```rust
declare_program!(anchor_orderbook);
```

This line declares the external orderbook program, making its types and instructions available for use.

### Features Demonstrated

1. **External Program Declaration**: Using `declare_program!` to reference the orderbook program
2. **CPI Implementation**: Making cross-program calls to place orders
3. **Account Structure**: Properly structuring accounts for external program interactions
4. **Type Imports**: Importing and using types from the external program

### Test Suite

The test demonstrates:
- Setting up token mints and associated token accounts
- Creating a buy order through CPI
- Verifying the order was created correctly on the external program

### Installation

1. Clone this repository:
```bash
git clone https://github.com/mahhheshh/anchor_declare_program_example.git
cd anchor_declare_program_example
```

2. Install dependencies:
```bash
yarn install
```

3. Build the program:
```bash
anchor build
```

### Running Tests

1. Start a local Solana validator:
```bash
solana-test-validator
```

2. Deploy the anchor orderbook program (in another terminal):
```bash
# Clone and deploy the orderbook program first
git clone https://github.com/Mahhheshh/anchor-orderbook.git
cd anchor-orderbook
anchor build
anchor deploy
cd ..
```

3. Run the tests:
```bash
anchor test --skip-local-validator
```

**Note**: The orderbook program must be deployed first since our program makes CPI calls to it. Make sure the program ID in the test file matches the deployed orderbook program ID.

## 🔍 Code Structure

```
├── programs/
│   └── anchor_declare_program_example/
│       └── src/
│           └── lib.rs                 # Main program with declare_program! usage
├── tests/
│   └── anchor_declare_program_example.ts  # Test demonstrating CPI calls
├── idls/
│   └── anchor_orderbook.json         # External program IDL
└── target/
    └── types/
        └── anchor_declare_program_example.ts  # Generated TypeScript types
```

## 📄 License

This project is licensed under the [MIT License](LICENSE).