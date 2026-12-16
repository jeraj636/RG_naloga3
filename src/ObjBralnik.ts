import { vec2, vec3 } from "gl-matrix";

export class OBJBralnik {
  static async precitaj(
    potDatoteke: string,
  ): Promise<{ indeksi: Uint32Array; tocke: Float32Array }> {
    const tocke = [] as Array<vec3>;
    const normale = [] as Array<vec3>;
    const teksturneKoordinate = [] as Array<vec2>;
    const trikotniki = [] as Array<string>;

    const besedilo = await (await fetch(potDatoteke)).text();
    for (let vrstica of besedilo.split(/\r?\n/)) {
      vrstica = vrstica.trim();
      if (!vrstica) continue;

      const delci = vrstica.split(/\s+/);
      if (delci[0] === "v") {
        tocke.push([Number(delci[1]), Number(delci[2]), Number(delci[3])]);
      } else if (delci[0] === "vn") {
        normale.push([Number(delci[1]), Number(delci[2]), Number(delci[3])]);
      } else if (delci[0] === "vt") {
        teksturneKoordinate.push([Number(delci[1]), Number(delci[2])]);
      } else if (delci[0] === "f") {
        trikotniki.push(delci[1], delci[2], delci[3]);
      }
    }
    const slovarck = new Map<string, number>();
    const vogali = [] as Array<number>;
    const indeksi = [] as Array<number>;
    for (const trikotnik of trikotniki) {
      let najdenIndeks = slovarck.get(trikotnik);
      if (najdenIndeks === undefined) {
        const novIndeks = vogali.length / 8;
        indeksi.push(novIndeks);
        const razdeljen = trikotnik.split("/");

        const tocka = tocke[Number(razdeljen[0]) - 1];
        const teksurnaKoor = teksturneKoordinate[Number(razdeljen[1]) - 1];
        const normala = normale[Number(razdeljen[2]) - 1];
        vogali.push(
          tocka[0],
          tocka[1],
          tocka[2],
          teksurnaKoor[0],
          teksurnaKoor[1],
          normala[0],
          normala[1],
          normala[2],
        );
        slovarck.set(trikotnik, novIndeks);
      } else {
        indeksi.push(najdenIndeks);
      }
    }
    return {
      indeksi: new Uint32Array(indeksi),
      tocke: new Float32Array(vogali),
    };
  }
}
