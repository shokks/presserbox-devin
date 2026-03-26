import { mutation } from "./_generated/server";

export const seedBarcelona = mutation({
  args: {},
  handler: async (ctx) => {
    // Check if Barcelona already exists
    const existing = await ctx.db
      .query("clubs")
      .withIndex("by_slug", (q) => q.eq("slug", "barcelona"))
      .unique();
    if (existing) return { message: "Barcelona already seeded", clubId: existing._id };

    const clubId = await ctx.db.insert("clubs", {
      name: "FC Barcelona",
      slug: "barcelona",
      league: "La Liga",
    });

    const players: Array<{ fullName: string; nicknames: string[] }> = [
      { fullName: "Lamine Yamal", nicknames: ["Lamine", "Yamal"] },
      { fullName: "Pedri", nicknames: ["Pedri", "Pedro González"] },
      { fullName: "Raphinha", nicknames: ["Raphinha", "Rapha"] },
      { fullName: "Robert Lewandowski", nicknames: ["Lewy", "Lewi", "Lewandowski"] },
      { fullName: "Marc-André ter Stegen", nicknames: ["TerStegen", "Marc", "MATS"] },
      { fullName: "Gavi", nicknames: ["Gavi", "Pablo Gavi"] },
      { fullName: "Dani Olmo", nicknames: ["Olmo", "Dani"] },
      { fullName: "Fermín López", nicknames: ["Fermín", "Fermin"] },
      { fullName: "Pau Cubarsí", nicknames: ["Cubarsí", "Pau"] },
      { fullName: "Ronald Araújo", nicknames: ["Araújo", "Araujo", "Ronald"] },
      { fullName: "Inigo Martínez", nicknames: ["Iñigo", "Martínez"] },
      { fullName: "Alejandro Balde", nicknames: ["Balde", "Álex Balde"] },
      { fullName: "Jules Koundé", nicknames: ["Koundé", "Kounde", "Jules"] },
      { fullName: "Frenkie de Jong", nicknames: ["Frenkie", "De Jong"] },
      { fullName: "Ansu Fati", nicknames: ["Ansu", "Fati"] },
      { fullName: "Ferran Torres", nicknames: ["Ferran", "Torres"] },
      { fullName: "Pau Víctor", nicknames: ["Pau Víctor", "Victor"] },
      { fullName: "Eric García", nicknames: ["Eric", "García"] },
      { fullName: "Wojciech Szczęsny", nicknames: ["Szczęsny", "Szczesny", "Tek"] },
      { fullName: "Héctor Fort", nicknames: ["Fort", "Héctor"] },
      { fullName: "Marc Casadó", nicknames: ["Casadó", "Casado", "Marc"] },
      { fullName: "Gerard Martín", nicknames: ["Gerard", "Martín"] },
    ];

    for (const player of players) {
      await ctx.db.insert("rosterEntries", {
        clubId,
        fullName: player.fullName,
        role: "Player",
        nicknames: player.nicknames,
        active: true,
      });
    }

    const staff: Array<{ fullName: string; role: string; nicknames: string[] }> = [
      { fullName: "Hansi Flick", role: "Head Coach", nicknames: ["Flick", "el míster", "der Trainer"] },
      { fullName: "Marcus Sorg", role: "Assistant Coach", nicknames: ["Sorg", "Marcus"] },
      { fullName: "Juan Carlos Unzué", role: "Assistant Coach", nicknames: ["Unzué", "Juan Carlos"] },
    ];

    for (const member of staff) {
      await ctx.db.insert("rosterEntries", {
        clubId,
        fullName: member.fullName,
        role: member.role,
        nicknames: member.nicknames,
        active: true,
      });
    }

    await ctx.db.insert("rosterEntries", {
      clubId,
      fullName: "Deco",
      role: "Sporting Director",
      nicknames: ["Deco"],
      active: true,
    });

    return { message: "Barcelona seeded successfully", clubId };
  },
});
