import type { Hotel, OutdoorArea, RoomType } from "../generated/prisma/client";

// Die Zimmer aller drei Hotels. Quelle: Obsidian-Notiz "Zimmerliste".
// Die maximale Belegung wird im Seed aus dem Zimmertyp abgeleitet.
export interface RoomSeed {
    hotel: Hotel;
    roomNumber: string;
    roomType: RoomType;
    outdoorArea: OutdoorArea;
}

export const rooms: RoomSeed[] = [
    // HPJ
    { hotel: "HPJ", roomNumber: "1", roomType: "DOUBLE", outdoorArea: "BALCONY" },
    { hotel: "HPJ", roomNumber: "2", roomType: "DOUBLE", outdoorArea: "BALCONY" },
    { hotel: "HPJ", roomNumber: "3", roomType: "DOUBLE", outdoorArea: "BALCONY" },
    { hotel: "HPJ", roomNumber: "4", roomType: "DOUBLE", outdoorArea: "BALCONY" },
    { hotel: "HPJ", roomNumber: "5", roomType: "DOUBLE", outdoorArea: "BALCONY" },
    { hotel: "HPJ", roomNumber: "6", roomType: "DOUBLE", outdoorArea: "BALCONY" },
    { hotel: "HPJ", roomNumber: "7", roomType: "DOUBLE", outdoorArea: "BALCONY" },
    { hotel: "HPJ", roomNumber: "8", roomType: "DOUBLE", outdoorArea: "BALCONY" },
    { hotel: "HPJ", roomNumber: "9", roomType: "DOUBLE", outdoorArea: "BALCONY" },
    { hotel: "HPJ", roomNumber: "10", roomType: "DOUBLE", outdoorArea: "NONE" },
    { hotel: "HPJ", roomNumber: "11", roomType: "DOUBLE", outdoorArea: "BALCONY" },
    { hotel: "HPJ", roomNumber: "1a", roomType: "DOUBLE", outdoorArea: "BALCONY" },
    { hotel: "HPJ", roomNumber: "2a", roomType: "DOUBLE", outdoorArea: "BALCONY" },
    { hotel: "HPJ", roomNumber: "3a", roomType: "DOUBLE", outdoorArea: "BALCONY" },
    { hotel: "HPJ", roomNumber: "4a", roomType: "DOUBLE", outdoorArea: "BALCONY" },
    { hotel: "HPJ", roomNumber: "5a", roomType: "DOUBLE", outdoorArea: "BALCONY" },
    { hotel: "HPJ", roomNumber: "6a", roomType: "DOUBLE", outdoorArea: "BALCONY" },
    { hotel: "HPJ", roomNumber: "7a", roomType: "DOUBLE", outdoorArea: "BALCONY" },
    { hotel: "HPJ", roomNumber: "8a", roomType: "DOUBLE", outdoorArea: "NONE" },
    // HJ2
    { hotel: "HJ2", roomNumber: "1N", roomType: "DOUBLE", outdoorArea: "TERRACE" },
    { hotel: "HJ2", roomNumber: "2N", roomType: "DOUBLE", outdoorArea: "TERRACE" },
    { hotel: "HJ2", roomNumber: "3N", roomType: "SINGLE", outdoorArea: "NONE" },
    { hotel: "HJ2", roomNumber: "4N", roomType: "DOUBLE", outdoorArea: "BALCONY" },
    { hotel: "HJ2", roomNumber: "5N", roomType: "DOUBLE", outdoorArea: "BALCONY" },
    { hotel: "HJ2", roomNumber: "6N", roomType: "DOUBLE", outdoorArea: "TERRACE" },
    // HJaD
    { hotel: "HJaD", roomNumber: "001", roomType: "DOUBLE", outdoorArea: "BALCONY" },
    { hotel: "HJaD", roomNumber: "002", roomType: "DOUBLE", outdoorArea: "BALCONY" },
    { hotel: "HJaD", roomNumber: "003", roomType: "DOUBLE", outdoorArea: "NONE" },
    { hotel: "HJaD", roomNumber: "004", roomType: "SINGLE", outdoorArea: "BALCONY" },
    { hotel: "HJaD", roomNumber: "101", roomType: "SINGLE", outdoorArea: "BALCONY" },
    { hotel: "HJaD", roomNumber: "102", roomType: "DOUBLE", outdoorArea: "NONE" },
    { hotel: "HJaD", roomNumber: "103", roomType: "DOUBLE", outdoorArea: "BALCONY" },
    { hotel: "HJaD", roomNumber: "104", roomType: "DOUBLE", outdoorArea: "BALCONY" },
    { hotel: "HJaD", roomNumber: "105", roomType: "DOUBLE", outdoorArea: "BALCONY" },
    { hotel: "HJaD", roomNumber: "106", roomType: "DOUBLE", outdoorArea: "BALCONY" },
    { hotel: "HJaD", roomNumber: "107", roomType: "DOUBLE", outdoorArea: "NONE" },
    { hotel: "HJaD", roomNumber: "108", roomType: "SINGLE", outdoorArea: "BALCONY" },
    { hotel: "HJaD", roomNumber: "201", roomType: "DOUBLE", outdoorArea: "BALCONY" },
    { hotel: "HJaD", roomNumber: "202", roomType: "DOUBLE", outdoorArea: "BALCONY" },
    { hotel: "HJaD", roomNumber: "203", roomType: "DOUBLE", outdoorArea: "BALCONY" },
    { hotel: "HJaD", roomNumber: "204", roomType: "DOUBLE", outdoorArea: "BALCONY" },
    { hotel: "HJaD", roomNumber: "205", roomType: "DOUBLE", outdoorArea: "NONE" },
];
