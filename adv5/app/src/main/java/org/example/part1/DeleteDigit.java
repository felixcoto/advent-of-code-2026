package org.example.part1;

public class DeleteDigit implements Button{

    @Override
    public int apply(int value) {
        return value/10;
    }

    @Override
    public String toString() {
        return "DeleteDigit []";
    }

}
