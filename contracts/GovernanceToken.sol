// SPDX-License-Identifier: MIT
pragma solidity ^0.8.20;

import "@openzeppelin/contracts/token/ERC20/ERC20.sol";
import "@openzeppelin/contracts/token/ERC20/extensions/ERC20Votes.sol";
import "@openzeppelin/contracts/token/ERC20/extensions/ERC20Permit.sol";
import "@openzeppelin/contracts/access/Ownable.sol";

/**
 * @title GovernanceToken
 * @notice ERC-20 token with voting and delegation capabilities
 * @dev Extends ERC20Votes for governance functionality
 *
 * Features:
 * - Standard ERC-20 functionality
 * - Voting power delegation (like COMP, UNI)
 * - Historical balance lookups via checkpoints
 * - Gasless approvals via ERC-20Permit
 * - Mintable by owner (for initial distribution)
 */
contract GovernanceToken is ERC20, ERC20Votes, Ownable {
    /// @notice Maximum supply cap (100 million tokens)
    uint256 public constant MAX_SUPPLY = 100_000_000 * 10**18;

    /// @notice Total minted supply tracking
    uint256 public totalMinted;

    // Events
    event TokensMinted(address indexed to, uint256 amount);
    event TokensBurned(address indexed from, uint256 amount);

    /**
     * @notice Constructor
     * @param initialSupply Initial token supply to mint to deployer
     */
    constructor(
        uint256 initialSupply
    ) ERC20("DAO Governance Token", "DGOV") ERC20Permit("DAO Governance Token") Ownable(msg.sender) {
        require(initialSupply <= MAX_SUPPLY, "Initial supply exceeds max");

        if (initialSupply > 0) {
            _mint(msg.sender, initialSupply);
            totalMinted = initialSupply;
            emit TokensMinted(msg.sender, initialSupply);
        }
    }

    /**
     * @notice Mint new tokens
     * @param to Recipient address
     * @param amount Amount to mint
     * @dev Only owner can mint. Respects MAX_SUPPLY cap
     */
    function mint(address to, uint256 amount) external onlyOwner {
        require(to != address(0), "Cannot mint to zero address");
        require(totalMinted + amount <= MAX_SUPPLY, "Exceeds max supply");

        _mint(to, amount);
        totalMinted += amount;
        emit TokensMinted(to, amount);
    }

    /**
     * @notice Burn tokens from sender
     * @param amount Amount to burn
     */
    function burn(uint256 amount) external {
        _burn(msg.sender, amount);
        emit TokensBurned(msg.sender, amount);
    }

    /**
     * @notice Get current voting power of an account
     * @param account Address to check
     * @return Current voting power
     */
    function getVotingPower(address account) external view returns (uint256) {
        return getVotes(account);
    }

    /**
     * @notice Get historical voting power at a specific block
     * @param account Address to check
     * @param blockNumber Block number for historical lookup
     * @return Historical voting power
     */
    function getPastVotingPower(address account, uint256 blockNumber) external view returns (uint256) {
        return getPastVotes(account, blockNumber);
    }

    // Required overrides for multiple inheritance

    function _update(address from, address to, uint256 amount)
        internal
        override(ERC20, ERC20Votes)
    {
        super._update(from, to, amount);
    }

    function nonces(address owner)
        public
        view
        override(ERC20Permit, Nonces)
        returns (uint256)
    {
        return super.nonces(owner);
    }
}
