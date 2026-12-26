import type { Kind } from "@/lib/models";
export function PetAvatar({ species, breedName = "", photo }: {
    species: Kind;
    breedName?: string;
    photo?: string | null;
}) {
    const n = breedName.toLowerCase();
    if (photo)
        return <img className="pet-avatar-photo" src={photo} alt={`${breedName} reference image`} loading="lazy" />;
    const cat = species === "CAT", rabbit = species === "RABBIT", hamster = species === "HAMSTER";
    if (species === "FISH") {
        const color = /goldfish/.test(n) ? "#e8a03d" : /guppy|tetra/.test(n) ? "#4a9ca7" : /betta/.test(n) ? "#ad5681" : "#659caa";
        return <svg className="pet-avatar-svg" viewBox="0 0 100 100" aria-label={`${breedName || "Fish"} illustration`} role="img">
            <path d="M67 44 91 27v46L67 56" fill={color} />
            <ellipse cx="43" cy="50" rx="33" ry="24" fill={color} />
            <path d="m39 27 15-14 11 19M39 72l13 13 9-17" fill={color} />
            <circle cx="25" cy="44" r="4" fill="#fff" />
            <circle cx="25" cy="44" r="2" fill="#294b3b" />
            <path d="M18 57q6 5 11 0" fill="none" stroke="#294b3b" strokeWidth="2" />
            <circle cx="84" cy="15" r="4" fill="#ffffff90" />
        </svg>;
    }
    if (species === "BIRD") {
        const color = /canary/.test(n) ? "#e5c54a" : /cockatiel|grey/.test(n) ? "#9eaca5" : /finch/.test(n) ? "#be9278" : "#6aab73";
        return <svg className="pet-avatar-svg" viewBox="0 0 100 100" aria-label={`${breedName || "Bird"} illustration`} role="img">
            <path d="m40 73-5 22 23-18" fill={color} />
            <ellipse cx="49" cy="57" rx="25" ry="30" fill={color} />
            <circle cx="56" cy="31" r="20" fill={color} />
            <path d="m74 30 17 9-17 8" fill="#e6a84f" />{/cockatiel/.test(n) && <path d="m48 17 3-16 7 14 6-10 2 14" fill="#e4cc59" />}<ellipse cx="40" cy="59" rx="12" ry="20" fill="#ffffff40" />
            <circle cx="61" cy="29" r="3" fill="#233f35" />
            <circle cx="66" cy="41" r="5" fill="#edb177" />
            <path d="m44 84-6 6m19-7-3 7" stroke="#775d48" strokeWidth="3" />
        </svg>;
    }
    const dark = /husky|british|russian|schnauzer/.test(n), light = /persian|spitz|pomeranian|maltese|angora|himalayan/.test(n);
    const color = dark ? "#8a9d9b" : light ? "#eee7d9" : /german|rottweiler|doberman/.test(n) ? "#9b7656" : cat ? "#dba971" : hamster ? "#dcad80" : rabbit ? "#c6b7a3" : "#d4aa79";
    const upright = cat || rabbit || /german|husky|spitz|chihuahua|indie|pariah|pomeranian/.test(n);
    return <svg className="pet-avatar-svg" viewBox="0 0 100 100" role="img" aria-label={`${breedName || species.toLowerCase()} illustration`}>
        {rabbit ? <>
            <ellipse cx="34" cy="24" rx="10" ry="23" fill={color} transform="rotate(-12 34 24)" />
            <ellipse cx="65" cy="24" rx="10" ry="23" fill={color} transform="rotate(12 65 24)" />
            <path d="m34 9 3 28m29-28-3 28" stroke="#d9aca9" strokeWidth="6" strokeLinecap="round" />
        </> : hamster ? <>
            <circle cx="24" cy="28" r="15" fill={color} />
            <circle cx="76" cy="28" r="15" fill={color} />
            <circle cx="24" cy="28" r="8" fill="#ecc7b7" />
            <circle cx="76" cy="28" r="8" fill="#ecc7b7" />
        </> : upright ? <>
            <path d="M20 50 16 8 43 30M57 30 84 8 80 50" fill={color} />
            <path d="m24 34-3-16 14 16m30 0 14-16-3 20" fill="#c39783" />
        </> : <>
            <ellipse cx="22" cy="48" rx="15" ry="28" fill={/pug/.test(n) ? "#886956" : color} transform="rotate(12 22 48)" />
            <ellipse cx="78" cy="48" rx="15" ry="28" fill={/pug/.test(n) ? "#886956" : color} transform="rotate(-12 78 48)" />
        </>}
        <ellipse cx="50" cy="55" rx="34" ry="32" fill={color} />{/bengal|tabby|domestic/.test(n) && <path d="m39 27 5 13m12-13-2 13m-25 4 10 4m32-4-10 4" stroke="#9f754d" strokeWidth="4" strokeLinecap="round" />}
        {dark && <path d="m29 35 14 13 7-16 8 16 14-13-9 36H38Z" fill="#f2eee5" />}
        <ellipse cx="50" cy="66" rx={/pug|persian/.test(n) ? 19 : 22} ry="16" fill={/pug/.test(n) ? "#785b49" : "#f3e7d6"} />
        <circle cx="37" cy="53" r="3.5" fill="#304338" />
        <circle cx="63" cy="53" r="3.5" fill="#304338" />
        <path d="m45 63 5 5 5-5Z" fill={cat || rabbit ? "#bd8b89" : "#34493e"} />
        <path d="M50 68v5m0 0q-6 4-10-1m10 1q6 4 10-1" fill="none" stroke="#465448" strokeWidth="1.7" strokeLinecap="round" />{(cat || rabbit || hamster) && <path d="m32 67-16-2m16 7-16 4m52-9 16-2m-16 7 16 4" stroke="#8e8a77" strokeWidth="1.5" />}
        {!cat && !rabbit && !hamster && <path d="M30 83q20 14 40 0" stroke="#4a8e70" strokeWidth="6" fill="none" />}
    </svg>;
}
