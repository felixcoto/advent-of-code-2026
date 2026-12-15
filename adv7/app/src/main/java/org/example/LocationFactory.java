package org.example;

import java.util.regex.Pattern;

public class LocationFactory {

	private static Pattern KNOWN_LOCALTION_PATTERN=Pattern.compile ("(?<loc>[A-Z]+) is at (?<x>[0-9]+),(?<y>[0-9]+)");
	private static Pattern RELATIVE_LOCALTION_PATTERN=Pattern.compile ("(?<loc>[A-Z]+) is (?<x>[\\+-][0-9]+),(?<y>[\\\\+-][0-9]+) from (?<locRel>[A-Z]+)");
	private static Pattern BETWEEN_LOCALTION_PATTERN=Pattern.compile ("(?<loc>[A-Z]+) is between (?<locRel1>[A-Z]+) and (?<locRel2>[A-Z]+)");
	public static Location parse(String locationString){
		var matcher=KNOWN_LOCALTION_PATTERN.matcher(locationString);
		if (matcher.find()){
			return new KnownLocation(
					matcher.group("loc"),
					Integer.parseInt(matcher.group("x")),
					Integer.parseInt(matcher.group("y"))
				);
		}

		matcher=RELATIVE_LOCALTION_PATTERN.matcher(locationString);
		if (matcher.find()){
			return new RelativeLocation(
					matcher.group("loc"),
					Integer.parseInt(matcher.group("x")),
					Integer.parseInt(matcher.group("y")),
					matcher.group("locRel")
			);
		}

		matcher=BETWEEN_LOCALTION_PATTERN.matcher(locationString);
		if (matcher.find()){
			return new BetweenLocation(
				matcher.group("loc"),
				matcher.group("locRel1"),
				matcher.group("locRel2")
			);
		}

		throw new IllegalArgumentException("Unknown location "+locationString);


	}
}
