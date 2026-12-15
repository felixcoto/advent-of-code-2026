package org.example.part2;

import java.nio.charset.StandardCharsets;
import java.util.ArrayList;
import java.util.Collection;
import java.util.HashMap;
import java.util.HashSet;
import java.util.LinkedList;
import java.util.List;
import java.util.Map;
import java.util.Scanner;
import java.util.Set;
import java.util.TreeSet;
import java.util.function.Function;
import java.util.regex.Pattern;
import java.util.stream.Collectors;
import java.util.stream.Stream;

public class App {
	private Map<Integer,List<Integer>> adjacency=new HashMap<>();
	private CoorMap coorMap=new CoorMap();
	public App(String text) {
		generateAdjacency(text);
		generateCoorMap(text);
	}
	
	private void generateCoorMap(String text) {
		adjacency
			.entrySet()
			.stream()
			.filter(e->e.getValue().size()>4)
			.findFirst()
			.ifPresent(e->{throw new IllegalArgumentException("Node "+e.getKey()+" has "+e.getValue()+" nodes and the max are 4");});

		Integer initialNode=null;
		{
			Integer initialNodeNodes=null;
			for (var node : adjacency.keySet()) {
				var currentNodes=adjacency.get(node).size();
				if (initialNodeNodes==null || initialNodeNodes<currentNodes){
					initialNodeNodes=currentNodes;
					initialNode=node;
					if (initialNodeNodes==4){
						break;
					}
				}
			}
		}


		

		coorMap.add(initialNode, new Coor(0, 0));
		var steps=new LinkedList<Object>();
		steps.add(new NodePositionsAction(initialNode,List.of(new Coor(0, 0))));

		while (coorMap.size()<adjacency.size()){
			var step=steps.peekFirst();
			if (step instanceof NodePositionsAction nodePositions){
				coorMap.remove(nodePositions.node);
				
				if (nodePositions.isEmpty()){
					steps.removeFirst();
				}else{
					var nextCoor=nodePositions.removeFirst();
					coorMap.add(nodePositions.node, nextCoor);
					var nodes=coorMap
							.nodeToCoorMap
							.keySet()
							.stream()
							.flatMap(n->adjacency.get(n).stream())
							.collect(Collectors.toSet());
					nodes.removeAll(coorMap.nodeToCoorMap.keySet());
					steps.addFirst(new NodesAction(nodes));
				}

			}else if(step instanceof NodesAction nodesAction){
				if (nodesAction.isEmpty()){
					steps.removeFirst();
				}else{
					Integer nodeSelected=null;
					List<Coor> positions = null;
					for (var node : nodesAction) {
						var nodes=adjacency
								.get(node)
								.stream()
								.filter(n->coorMap.nodeToCoorMap.containsKey(n))
								.toList();

						
						var positionsCounted=nodes
								.stream()
								.map(n->coorMap.nodeToCoorMap.get(n))
								.flatMap(c->
									Stream.of(
										new Coor(c.x+1, c.y),
										new Coor(c.x, c.y+1),
										new Coor(c.x-1, c.y),
										new Coor(c.x, c.y-1)
									)
								)
								.filter(c->!coorMap.usedCoords.contains(c))
								.collect(Collectors.groupingBy(Function.identity(),Collectors.counting()));
						var currentPositions=positionsCounted
								.entrySet()
								.stream()
								.filter(e->e.getValue().equals((long)nodes.size()))
								.map(e->e.getKey())
								.toList();
						if (positions==null || positions.size()>currentPositions.size()){
							nodeSelected=node;
							positions=currentPositions;
							if (positions.size()==0){
								break;
							}
						}
					}
					if (positions.size()==0){
						steps.removeFirst();
					}else{
						steps.addFirst(new NodePositionsAction(nodeSelected, positions));
					}
				}
			}else{
				throw new RuntimeException("Unknown step type "+step);
			}


		}
	}


	private class NodesAction extends ArrayList<Integer>{
		public Integer lastSelectedNode;

		public NodesAction(Collection<? extends Integer> c) {
			super(c);
		}
		
	}

	private class NodePositionsAction extends ArrayList<Coor>{
		public int node;
		public Coor lastSelectedCoor;

		public NodePositionsAction(int node, Collection<? extends Coor> c) {
			super(c);
			this.node = node;
		}
		@Override
		public Coor removeFirst() {
			var coor= super.removeFirst();
			lastSelectedCoor=coor;
			return coor;
		}
	}



	private void generateAdjacency(String text) {
		Function<? super Integer, ? extends List<Integer>> fnMaps=i->new ArrayList<Integer>();
		try(var sc=new Scanner(text)){
			var digitsPattern=Pattern.compile("\\d+");
			while (sc.hasNextLine()){
				var matcher=digitsPattern.matcher(sc.nextLine());
				if (!matcher.find()){
					continue;
				}


				var destinations=new HashSet<Integer>();
				var origin=Integer.parseInt(matcher.group());
				
				
				while (matcher.find()){
					destinations.add(Integer.parseInt(matcher.group()));
				}
				
				for (Integer destination : destinations) {
					adjacency.computeIfAbsent(origin,fnMaps).add(destination);
					adjacency.computeIfAbsent(destination,fnMaps).add(origin);
				}
				

				
			}
		}
	}

	public Coor projectAndCalculateCoor(int node, Map<Integer,Coor> projectionMap){
		if (projectionMap.size()<3){
			throw new IllegalArgumentException("At least needed 3 points");
		}
		var nodesOrdered=projectionMap
			.keySet()
			.stream()
			.sorted()
			.limit(3)
			.toList()
		;
		 

		var u2=coorMap.nodeToCoorMap.get(nodesOrdered.get(0)).substract(coorMap.nodeToCoorMap.get(nodesOrdered.get(1)));
		var u3=coorMap.nodeToCoorMap.get(nodesOrdered.get(0)).substract(coorMap.nodeToCoorMap.get(nodesOrdered.get(2)));

		var det=u2.x*u3.y-u2.y*u3.x;

		var uk=coorMap.nodeToCoorMap.get(nodesOrdered.get(0)).substract(coorMap.nodeToCoorMap.get(node));

		var alpha=((uk.x*u3.y)-(uk.y*u3.x));
		var beta=(u2.x*uk.y-u2.y*uk.x);

		var v2=projectionMap.get(nodesOrdered.get(0)).substract(projectionMap.get(nodesOrdered.get(1)));
		var v3=projectionMap.get(nodesOrdered.get(0)).substract(projectionMap.get(nodesOrdered.get(2)));

		return new Coor(
			projectionMap.get(nodesOrdered.get(0)).x+(alpha*v2.x+beta*v3.x)/det,
			projectionMap.get(nodesOrdered.get(0)).y+(alpha*v2.y+beta*v3.y)/det

		);
	}


	public class CoorMap{
		public Map<Integer,Coor> nodeToCoorMap=new HashMap<>();
		public Set<Coor> usedCoords=new HashSet<>();

		private void add(int node,Coor coor){
			nodeToCoorMap.put(node, coor);
			usedCoords.add(coor);
		}

		public int size() {
			return nodeToCoorMap.size();
		}

		public void remove (int node){
			var coor=nodeToCoorMap.remove(node);
			usedCoords.remove(coor);
		}
	}

	public static record Coor(int x,int y){
		public Coor substract(Coor p2){
			return new Coor(p2.x-this.x,p2.y-this.y);
		}
	}

	/*public class Coor{
		public Integer up;
		public Integer down;
		public Integer left;
		public Integer right;

		
	}*/

	/*public enum Direction{
		UP,DOWN,LEFT,RIGHT;

		private Direction(Direction opposite){
			this.opposite=opposite;
		}
		private Direction opposite;
		public Direction opposite(){
			return opposite;
		}
	}*/

	public CoorMap getCoorMap() {
		return coorMap;
	}

	public static void main(String[] args) throws Exception {
		try(var in=App.class.getResourceAsStream("/input.txt")){
			var text=new String(in.readAllBytes(),StandardCharsets.UTF_8);
			var app=new App(text);
			System.out.println("Part 2: "+app.coorMap.nodeToCoorMap);
			Coor result = app.projectAndCalculateCoor(
					2026, 
					Map.of(1,new App.Coor(47,30),2,new App.Coor(29, 59),3,new App.Coor(56,35))
				);
			System.out.println("Part 2, point 2026: "+result);
		}
	}
}
