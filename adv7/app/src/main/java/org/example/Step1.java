package org.example;

import java.util.HashMap;
import java.util.LinkedList;
import java.util.function.Function;
import java.util.stream.Collectors;

public class Step1 {

	public static Coor findShovel(String locations){
		var map=locations
				.lines()
				.map(LocationFactory::parse)
				.collect(Collectors.groupingBy(Location::getId));

		var coorLocations=new HashMap<String,Coor>();
		var pendingLocations=new LinkedList<Location>();
		
		pendingLocations.addLast(map.get("SHOVEL").get(0));
		while (!pendingLocations.isEmpty()){
			var lastLocation=pendingLocations.removeLast();
			if (lastLocation instanceof KnownLocation knownLocation){
				coorLocations.put(knownLocation.getId(), knownLocation.getCoor());
			}else if (lastLocation instanceof RelativeLocation relativeLocation){
				var coorLocation=coorLocations.get(relativeLocation.getIdRel());
				if (coorLocation!=null){
					var coor=new Coor(
						relativeLocation.getX()+coorLocation.x(),
						relativeLocation.getY()+coorLocation.y()
					);
					coorLocations.put(relativeLocation.getId(), coor);
				}else{
					pendingLocations.addLast(relativeLocation);
					var mapLocations=map.get(relativeLocation.getIdRel());
					if (mapLocations.size()>1){
						throw new RuntimeException("Multiple locations for "+mapLocations);
					}
					pendingLocations.addLast(mapLocations.getFirst());
				}
			}else if (lastLocation instanceof BetweenLocation betweenLocation){
				var coorLocation1=coorLocations.get(betweenLocation.getIdRel1());
				var coorLocation2=coorLocations.get(betweenLocation.getIdRel2());
				if (coorLocation1!=null && coorLocation2!=null){
					var coor=new Coor(
						(coorLocation1.x()+coorLocation2.x())/2,
						(coorLocation1.y()+coorLocation2.y())/2
					);
					coorLocations.put(betweenLocation.getId(), coor);
				}else{
					pendingLocations.addLast(betweenLocation);
					if (coorLocation1==null){
						var mapLocations=map.get(betweenLocation.getIdRel1());
						if (mapLocations.size()>1){
							throw new RuntimeException("Multiple locations for "+mapLocations);
						}
						pendingLocations.addLast(mapLocations.getFirst());
					}
					if (coorLocation2==null){
						var mapLocations=map.get(betweenLocation.getIdRel2());
						if (mapLocations.size()>1){
							throw new RuntimeException("Multiple locations for "+mapLocations);
						}
						pendingLocations.addLast(mapLocations.getFirst());
					}
				}
			}

		}
		return coorLocations.get("SHOVEL");
	}
}
