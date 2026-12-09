package org.example.part1;

public class Replace implements Button{
    private final char from;
    private final char to;

    @Override
    public int apply(int value) {
       return Integer.parseInt(Integer.toString(value).replace(from, to));
    }

    public Replace(char from, char to) {
        this.from = from;
        this.to = to;
    }

    @Override
    public String toString() {
        return "Replace [from=" + from + ", to=" + to + "]";
    }

}
