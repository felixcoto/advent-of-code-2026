package org.example.part1;

public class None implements Button{

    @Override
    public int apply(int value) {
        return value;
    }

    @Override
    public String toString() {
        return "None []";
    }

}
