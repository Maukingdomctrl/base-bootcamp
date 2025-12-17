// SPDX-License-Identifier: MIT
pragma solidity ^0.8.0;

contract ControlStructures {
    // Custom error forAfterHours
    error AfterHours(uint time);

    /**
     * @dev Returns FizzBuzz result based on number divisibility
     * @param _number The number to check
     * @return string "Fizz", "Buzz", "FizzBuzz", or "Splat"
     */
    function fizzBuzz(uint _number) public pure returns (string memory) {
        // Check if divisible by both 3 and 5 (must check this first)
        if (_number % 3 == 0 && _number % 5 == 0) {
            return "FizzBuzz";
        }
        // Check if divisible by 3
        else if (_number % 3 == 0) {
            return "Fizz";
        }
        // Check if divisible by 5
        else if (_number % 5 == 0) {
            return "Buzz";
        }
        // None of the above
        else {
            return "Splat";
        }
    }

    /**
     * @dev Returns time of day message with various checks
     * @param _time The time in 24-hour format (e.g., 1430 for 2:30 PM)
     * @return string Time of day message
     */
    function doNotDisturb(uint _time) public pure returns (string memory) {
        // Panic if time >= 2400
        if (_time >= 2400) {
            assert(false); // This triggers a panic
        }

        // Revert with custom error if after hours (> 2200 or < 800)
        if (_time > 2200 || _time < 800) {
            revert AfterHours(_time);
        }

        // Revert with string message if at lunch (1200-1259)
        if (_time >= 1200 && _time <= 1259) {
            revert("At lunch!");
        }

        // Morning (800-1199)
        if (_time >= 800 && _time <= 1199) {
            return "Morning!";
        }

        // Afternoon (1300-1799)
        if (_time >= 1300 && _time <= 1799) {
            return "Afternoon!";
        }

        // Evening (1800-2200)
        if (_time >= 1800 && _time <= 2200) {
            return "Evening!";
        }

        // Fallback (should never reach here based on the logic)
        return "";
    }
}