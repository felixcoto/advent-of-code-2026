package org.example.part1;

public class Divide implements Button{
    private int divisor;

    @Override
    public int apply(int value) {
        return value/divisor;
    }

    public Divide(int divisor) {
        this.divisor = divisor;
    }

    @Override
    public String toString() {
        return "Divide [divisor=" + divisor + "]";
    }

}
