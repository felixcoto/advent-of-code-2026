package org.example.part1;

public class AddDigit implements Button{
    public int digit;

    public AddDigit(int digit) {
        this.digit = digit;
    }

    @Override
    public int apply(int value) {
        return value*10+digit;
    }

    @Override
    public String toString() {
        return "AddDigit [digit=" + digit + "]";
    }
    
    
}
