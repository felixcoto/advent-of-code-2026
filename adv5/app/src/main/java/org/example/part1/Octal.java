package org.example.part1;

public class Octal implements Button{

    @Override
    public int apply(int value) {
        return Integer.parseInt(Integer.toString(value, 8));
    }

    @Override
    public String toString() {
        return "Octal []";
    }

    
}
