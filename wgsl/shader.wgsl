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

fn lambert(I : vec4f, Rd : vec4f, l : vec4f, n : vec4f) ->vec4f{
    return I * Rd * max(0.0, dot(l, n));
}
fn phong(I : vec4f, Rs : vec4f, n : vec4f, l : vec4f, e : vec4f, s : f32) -> vec4f{
    var r = reflect(-l, n);
    return I * Rs * pow(max(0.0, dot(r, e)), s);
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
    var n : vec4f = vec4f(normalize(vhod.normalaVogala), 0.0);
    var Rd : vec4f = vec4f(material.difuzna, 1.0) * textureSample(difuznaTekstura, vzorcevalnik, vhod.teksturneKoordinate);
    var Rs : vec4f = vec4f(material.zrcalna, 1.0) * textureSample(zrcalnaTeskstura, vzorcevalnik, vhod.teksturneKoordinate);
    var La : vec4f = vec4f(luciSplosno.ambient, 1.0);

    var ambientniaKomponenta = La * Rd;
    var zupanovaKomponenta : vec4f = vec4f(luciSplosno.zupanovKoeficient, 0.0, 0.0, 0.0);
    var lambertovaKomponenta : vec4f = vec4f(0.0, 0.0, 0.0, 0.0);
    var phongovaKomponenta : vec4f = vec4f(0.0, 0.0, 0.0, 0.0);
    for(var i : u32 = 0; i < u32(luciSplosno.stLuck); i++)
    {
        var trenutnaLucka = lucke[i];
        var l : vec4f = vec4f(0.0, 0.0, 0.0, 0.0);
        var I : vec4f = vec4f(trenutnaLucka.moc * trenutnaLucka.barva, 1.0);
        var e : vec4f = -vec4f(normalize(vhod.tockaVSvetu - kamera.pozicija), 0.0);
        var s : f32 = material.sijaj;
        if(trenutnaLucka.tip == 1)
        {
            //tocka
            l = vec4f(-normalize(vhod.tockaVSvetu - trenutnaLucka.vir), 0.0);
            var d : f32 = distance(vhod.tockaVSvetu, trenutnaLucka.vir);
            if(d > 0.0001)
            {
                I = I / (d * d);
            }
        }
        else
        {
            l = vec4(-trenutnaLucka.vir, 0.0);
            //odaljen
        }
        lambertovaKomponenta += lambert(I, Rd, l, n);
        phongovaKomponenta += phong(I, Rs, n, l, e, s);
    }

    return zupanovaKomponenta + ambientniaKomponenta + lambertovaKomponenta + phongovaKomponenta;
}
