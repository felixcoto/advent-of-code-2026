package org.example.part1;

public class Multiply implements Button{
    private int factor;


    @Override
    public String toString() {
        return "Multiply [factor=" + factor + "]";
    }


    public Multiply(int factor) {
        this.factor = factor;
    }


    @Override
    public int apply(int value) {
        return value*factor;
    }

}
