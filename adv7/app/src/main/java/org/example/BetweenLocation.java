package org.example;

/**
 * BetweenLocation
 */
public class BetweenLocation implements Location {

	private String id;
	private String idRel1;
	private String idRel2;

	public BetweenLocation(String id, String idRel1, String idRel2) {
		this.id = id;
		this.idRel1 = idRel1;
		this.idRel2 = idRel2;

	}

	public String getId() {
		return id;
	}

	public String getIdRel1() {
		return idRel1;
	}

	public String getIdRel2() {
		return idRel2;
	}

	@Override
	public String toString() {
		return "BetweenLocation [id=" + id + ", idRel1=" + idRel1 + ", idRel2=" + idRel2 + "]";
	}

}
