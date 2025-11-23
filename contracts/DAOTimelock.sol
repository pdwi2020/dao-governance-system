// SPDX-License-Identifier: MIT
pragma solidity ^0.8.20;

import "@openzeppelin/contracts/governance/TimelockController.sol";

/**
 * @title DAOTimelock
 * @notice Timelock contract for delayed execution of governance proposals
 * @dev Extends OpenZeppelin's TimelockController
 *
 * Features:
 * - Minimum delay before execution (default: 2 days)
 * - Role-based access control
 * - Queue proposals after they pass
 * - Execute proposals after delay expires
 * - Cancel functionality for emergencies
 *
 * Roles:
 * - PROPOSER_ROLE: Can schedule operations (Governor contract)
 * - EXECUTOR_ROLE: Can execute operations (anyone can execute by default)
 * - CANCELLER_ROLE: Can cancel pending operations
 * - TIMELOCK_ADMIN_ROLE: Can manage roles
 */
contract DAOTimelock is TimelockController {
    /**
     * @notice Constructor
     * @param minDelay Minimum delay in seconds (e.g., 172800 = 2 days)
     * @param proposers Addresses that can propose (usually Governor contract)
     * @param executors Addresses that can execute (address(0) = anyone)
     * @param admin Address with admin rights (should be Governor or multisig)
     */
    constructor(
        uint256 minDelay,
        address[] memory proposers,
        address[] memory executors,
        address admin
    ) TimelockController(minDelay, proposers, executors, admin) {}

    /**
     * @notice Get the minimum delay for operations
     * @return Minimum delay in seconds
     */
    function getMinDelay() external view returns (uint256) {
        return super.getMinDelay();
    }

    /**
     * @notice Check if an operation is pending
     * @param id Operation identifier
     * @return True if operation is pending
     */
    function isOperationPending(bytes32 id) external view returns (bool) {
        return super.isOperationPending(id);
    }

    /**
     * @notice Check if an operation is ready for execution
     * @param id Operation identifier
     * @return True if operation is ready
     */
    function isOperationReady(bytes32 id) external view returns (bool) {
        return super.isOperationReady(id);
    }

    /**
     * @notice Check if an operation is done
     * @param id Operation identifier
     * @return True if operation is done
     */
    function isOperationDone(bytes32 id) external view returns (bool) {
        return super.isOperationDone(id);
    }

    /**
     * @notice Get timestamp when an operation becomes ready
     * @param id Operation identifier
     * @return Timestamp when operation can be executed
     */
    function getTimestamp(bytes32 id) external view returns (uint256) {
        return super.getTimestamp(id);
    }
}
