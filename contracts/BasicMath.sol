// SPDX-License-Identifier: MIT
pragma solidity ^0.8.0;

contract BasicMath {
    /**
     * @dev Adds two unsigned integers with overflow detection
     * @param _a First number to add
     * @param _b Second number to add
     * @return sum The result of _a + _b, or 0 if overflow occurs
     * @return error True if overflow occurred, false otherwise
     */
    function adder(uint _a, uint _b) public pure returns (uint sum, bool error) {
        unchecked {
            sum = _a + _b;
            // Overflow occurs if sum is less than either operand
            if (sum < _a) {
                return (0, true);
            }
            return (sum, false);
        }
    }

    /**
     * @dev Subtracts two unsigned integers with underflow detection
     * @param _a Number to subtract from
     * @param _b Number to subtract
     * @return difference The result of _a - _b, or 0 if underflow occurs
     * @return error True if underflow occurred, false otherwise
     */
    function subtractor(uint _a, uint _b) public pure returns (uint difference, bool error) {
        // Underflow occurs if _b is greater than _a
        if (_b > _a) {
            return (0, true);
        }
        return (_a - _b, false);
    }
}