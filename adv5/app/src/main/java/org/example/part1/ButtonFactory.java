package org.example.part1;

import java.util.regex.Pattern;

public class ButtonFactory {
    public static Button parse(String buttonString){
        {
            var matcher=Pattern.compile("\\[(\\d)\\]").matcher(buttonString);
            if (matcher.matches()){
                return new AddDigit(Integer.parseInt(matcher.group(1)));
            }
        }
        {
            var matcher=Pattern.compile("\\[\\*(\\d+)\\]").matcher(buttonString);
            if (matcher.matches()){
                return new Multiply(Integer.parseInt(matcher.group(1)));
            }
        }
        {
            var matcher=Pattern.compile("\\[/(\\d+)\\]").matcher(buttonString);
            if (matcher.matches()){
                return new Divide(Integer.parseInt(matcher.group(1)));
            }
        }
        {
            var matcher=Pattern.compile("\\[(\\d)->(\\d)\\]").matcher(buttonString);
            if (matcher.matches()){
                return new Replace(matcher.group(1).charAt(0),matcher.group(2).charAt(0));
            }
        }
        if (buttonString.equals("[oct]")){
            return new Octal();
        }

        if (buttonString.equals("[bksp]")){
            return new DeleteDigit();
        }

        throw new IllegalArgumentException("Unknown button "+buttonString);
    }
}
