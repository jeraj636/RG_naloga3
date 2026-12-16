struct Tocka {
    @location(0) pozicija : vec3f,
    @location(1) teksturneKoordinate : vec2f,
    @location(2) normala : vec3f,
}

struct KameraU {
    matrika : mat4x4f,
    pozicija : vec3f,
    _plac : f32,
}

struct Luc {
    vir : vec3f,
    tip : f32,
    barva : vec3f,
    moc : f32,
}
struct SplosnoLuciU {
    ambient : vec3f,
    zupanovKoeficient : f32,
    _plac : vec3f,
    stLuck : f32,
}

struct ObjektU {
    matrika : mat4x4f,
    matrikaNormale : mat4x4f,
}

struct MaterialU {
    difuzna : vec3f,
    sijaj : f32,
    zrcalna : vec3f,
    _plac : f32
}
struct VerteksIzhod{
    @builtin(position) position : vec4f,
    @location(0) teksturneKoordinate : vec2f,
    @location(1) normalaVogala : vec3f,
    @location(2) tockaVSvetu : vec3f,
}
struct FragmentVhod {
    @location(0) teksturneKoordinate : vec2f,
    @location(1) normalaVogala : vec3f,
    @location(2) tockaVSvetu : vec3f,
}
@group(0) @binding(0) var<uniform> kamera : KameraU;

@group(1) @binding(0) var<uniform> luciSplosno : SplosnoLuciU;
@group(1) @binding(1) var<storage, read> lucke : array<Luc>;

@group(2) @binding(0) var<uniform> objekt : ObjektU;

@group(3) @binding(0) var<uniform> material : MaterialU;
@group(3) @binding(1) var difuznaTekstura : texture_2d<f32>;
@group(3) @binding(2) var zrcalnaTeskstura : texture_2d<f32>;
@group(3) @binding(3) var vzorcevalnik : sampler;

fn lambert(intenziteta : f32, rd : vec3f, l : vec3f, n : vec3f) ->vec3f{
    return intenziteta * rd * max(0.0, dot(l, n));
}
fn phong(intenziteta : f32, rs : vec3f, n : vec3f, l : vec3f, e : vec3f, s : f32) -> vec3f{
    var r = reflect(-l, n);
    return intenziteta * rs * pow(max(0.0, dot(r, e)), s);
}

@vertex
fn vs(tocka : Tocka) -> VerteksIzhod {
    var izhod : VerteksIzhod;

    var tockaVSvetu : vec4f = objekt.matrika * vec4f(tocka.pozicija, 1.0);

    izhod.position = kamera.matrika * tockaVSvetu;
    izhod.teksturneKoordinate = tocka.teksturneKoordinate;

    var normalaVSvetu = objekt.matrikaNormale * vec4f(tocka.normala, 0.0);
    izhod.normalaVogala = normalize(vec3f(normalaVSvetu.x, normalaVSvetu.y, normalaVSvetu.z));

    izhod.tockaVSvetu = vec3f(tockaVSvetu.x, tockaVSvetu.y, tockaVSvetu.z);

    return izhod;
}

@fragment
fn fs(vhod : FragmentVhod) -> @location(0) vec4f {
    var zupanovaKomponenta = vec4f(luciSplosno.zupanovKoeficient, 0.0, 0.0, 0.0);
    var difuznaTek = textureSample(difuznaTekstura, vzorcevalnik, vhod.teksturneKoordinate);
    var zrcalnaTek = textureSample(zrcalnaTeskstura, vzorcevalnik, vhod.teksturneKoordinate);

    var ambient = luciSplosno.ambient * (material.difuzna * difuznaTek.rgb);
    var osvetlitev : vec3f = vec3f(0.0, 0.0, 0.0);

    var n = normalize(vhod.normalaVogala);
    var e = normalize(kamera.pozicija - vhod.tockaVSvetu);

    for (var i = 0u; i < arrayLength(&lucke); i += 1)
    {
        var trenutnalucka : Luc = lucke[i];
        var smer : vec3f;
        var intenziteta = trenutnalucka.moc;

        if (trenutnalucka.tip == 0.0)
        {
            smer = -normalize(trenutnalucka.vir);
        } else {
            var doLucke = trenutnalucka.vir - vhod.tockaVSvetu;
            var razdalja = max(length(doLucke), 0.001);
            smer = doLucke / razdalja;
            intenziteta /= (razdalja * razdalja);
        }

        var lambertovDel = lambert(intenziteta, material.difuzna * difuznaTek.rgb, smer, n);
        var phongovDel = phong(intenziteta, material.zrcalna * zrcalnaTek.rgb, n, smer, e, material.sijaj);
        osvetlitev += trenutnalucka.barva * (lambertovDel + phongovDel);
    }

    return vec4f(zupanovaKomponenta.rgb + ambient.rgb + osvetlitev, difuznaTek.a);
}
