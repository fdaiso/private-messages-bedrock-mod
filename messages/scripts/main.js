import {
    world,
    CommandPermissionLevel,
    CustomCommandStatus,
    CustomCommandParamType,
    system,
    Player
} from "@minecraft/server";
/// BRO PLEASE DO SOME SYSTEM DESGIN THIS IS SO AHH 😭😭



system.beforeEvents.startup.subscribe(({ customCommandRegistry }) => {
  customCommandRegistry.registerEnum("chat:colorhelp", ["color"]);

    customCommandRegistry.registerCommand(
        {
            name: "chat:help",
            description: "Displays help information for all custom team and messaging commands",
            permissionLevel: CommandPermissionLevel.Any,
            cheatsRequired: false,
            optionalParameters: [
                {
                    name: "chat:colorhelp",
                    type: CustomCommandParamType.Enum, 
                    mandatory: false
                }
            ]
        },
        (origin, colorhelp) => {
            const player = origin.sourceEntity;
            if (!(player instanceof Player)) {
                return {
                    status: CustomCommandStatus.Failure,
                    message: "Only players can run this command.",
                };
            }

            system.run(() => {
              if (!colorhelp) {
                player.sendMessage(`§l=== Private Chat & Team Commands Help ===`);
                player.sendMessage("§e/chat:help §7- Displays this help menu.");
                player.sendMessage("§e/chat:dm <target> <message> §7- Privately messages a player.");
                player.sendMessage("§e/chat:create <teamName> [color] §7- Creates a team with you as a leader with an optional color.");
                player.sendMessage("§e/chat:add <teamName> <playerName> §7- Adds an online player to your team §o(Leaders only)§r§7.");
                player.sendMessage("§e/chat:remove <teamName> <playerName> §7- Removes an online player from your team §o(Leaders only)§r§7.");
                player.sendMessage("§e/chat:tm <teamName> <message> §7- Sends a private message to your team.");
                player.sendMessage("§e/chat:leave <teamName> §7- Leaves a team §o(Disbands it if you're the leader)§r§7.");
                player.sendMessage("§e/chat:leaveall §7- Leaves or disbands all teams you are in.");
                player.sendMessage("§e/chat:teamlist §7- Lists your teams §o(* indicates you are the leader)§r§7.");
                player.sendMessage("§e/chat:listplayers <teamName> §7- Lists online members in a team.");
                
                player.sendMessage("§b§l--- Short Player Name Feature ---");
                player.sendMessage("§7Commands like §fchat:dm§7 and §fchat:add§7 feature smart lookup:");
                player.sendMessage("§7§fSuffix/Last Letter: §7If a player's name contains an underscore (e.g. §eplayer_a§7), you can type just §ea§7.");
                player.sendMessage("§7§fDot Conversion: §7Typing a dot (§eA.2§7) automatically maps to parentheses for a player. (§eA(2)§7).");
              } else {
                player.sendMessage("§0Black §1Dark Blue §2Dark Green §3Dark Aqua §4Dark Red §5Dark Purple §6Gold §7Gray §8Dark Gray §9Blue §aGreen §bAqua §cRed §dLight Purple §eYellow §fWhite §gMinecoin Gold §hQuartz §iIron §jNetherite §mRedstone §nCopper §pMaterial Gold §qEmerald §sDiamond §tLapis §uAmethyst §vResin §wParty Blue");
              }
                
            });

            return { status: CustomCommandStatus.Success };
        }
    );
});
/*
dm: origin, targetPlayer, message -> message
message another player 
*/
system.beforeEvents.startup.subscribe(({ customCommandRegistry }) => {
    customCommandRegistry.registerCommand(
        {
            name: "chat:dm",
            description: "Privately messages a player",
            permissionLevel: CommandPermissionLevel.Any,
            cheatsRequired: false,
            mandatoryParameters: [
                { type: CustomCommandParamType.String, name: "targetPlayer" },
                { type: CustomCommandParamType.String, name: "message" }
            ],
            
        },
        (origin, targetPlayer, message) => {
            let searchName = targetPlayer.trim().toLowerCase();
            // find the online Player object matching the string
            const matchedPlayer = searchPlayer(targetPlayer);
            if (!matchedPlayer) {
              return {
                status: CustomCommandStatus.Failure,
                message: `Player "${searchName}" could not be found online.`
              };
            }
            const senderName = origin.sourceEntity?.name ?? "Server";
    
            system.run(() => {
              origin.sourceEntity.sendMessage(`§7§oSent "${message}" to <${matchedPlayer.name}>`);
              matchedPlayer.sendMessage(`§7[${senderName} -> You]: §f${message}`);
            });
            return { status: CustomCommandStatus.Success };
          }
    );
});

const colorMap = new Map();
colorMap.set("black", "§0");
colorMap.set("dark_blue", "§1");
colorMap.set("dark_green", "§2");
colorMap.set("dark_aqua", "§3");
colorMap.set("dark_red", "§4");
colorMap.set("dark_purple", "§5");
colorMap.set("gold", "§6");
colorMap.set("gray", "§7");
colorMap.set("dark_gray", "§8");
colorMap.set("blue", "§9");
colorMap.set("green", "§a");
colorMap.set("aqua", "§b");
colorMap.set("red", "§c");
colorMap.set("light_purple", "§d");
colorMap.set("yellow", "§e");
colorMap.set("white", "§f");
// Bedrock-Exclusive Colors
colorMap.set("minecoin_gold", "§g");
colorMap.set("material_quartz", "§h");
colorMap.set("material_iron", "§i");
colorMap.set("material_netherite", "§j");
colorMap.set("material_redstone", "§m");
colorMap.set("material_copper", "§n");
colorMap.set("material_gold", "§p");
colorMap.set("material_emerald", "§q");
colorMap.set("material_diamond", "§s");
colorMap.set("material_lapis", "§t");
colorMap.set("material_amethyst", "§u");
colorMap.set("material_resin", "§v");

const colors = [...colorMap.keys()];

function normalizeName(tag) {
  let tagString = tag;
  if (tagString.includes("*")) {
    tagString = tagString.substring(1);
  }
  if (tagString.includes("§")) {
    tagString = tagString.substring(2);
  }
  return tagString;
}

function searchPlayer(targetPlayer) {
  let searchName = targetPlayer.trim().toLowerCase();
  // find the online Player object matching the string
  if (searchName.includes(".")) {
    searchName = searchName.replace(".", "(") + ")";
  } 
  const players = world.getAllPlayers();
  // check for exact full-name match first player_a or player_a(1) and only using a to search
  const exactMatch = players.find((player) => player.name.toLowerCase() === searchName);
  if (exactMatch) return exactMatch;
  // fall back using the full name of the player 
  return players.find((player) => player.name.toLowerCase().endsWith(`_${searchName}`));
}

function isPlayerLeader(player,teamTag) {
  const leaderTag = player.getTags().find((tag) => tag.startsWith("*§") && tag.substring(3).toLowerCase() === teamTag.toLowerCase());
  if (!leaderTag) {
    return false;
  } else {
    return true;
  }
}
/*
function isPlayerTeam(player, teamTag) {
  const playerTeamTag = player.getTags().find((tag) => tag.startsWith("*§") && tag.substring(3).toLowerCase() === teamTag.toLowerCase());
  if (!playerTeamTag) {
    return false;
  } else {
    return true;
  }
}
*/
system.beforeEvents.startup.subscribe(({ customCommandRegistry }) => {
  customCommandRegistry.registerEnum("chat:color", colors);
  customCommandRegistry.registerCommand(
      {
          name: "chat:create",
          description: "Create a new team with an optional color",
          permissionLevel: CommandPermissionLevel.Any,
          cheatsRequired: false,
          mandatoryParameters: [
              { type: CustomCommandParamType.String, name: "teamName" },
          ],
          optionalParameters : [
            { type: CustomCommandParamType.Enum, name: "chat:color" }
          ]
      },
      (origin, teamName, color) => {
        if (teamName.includes("§") || teamName.includes("*")) return {
          status: CustomCommandStatus.Failure,
          message: `Illegal symbols in "${teamName}".`
        }
        if (teamName.includes("Enabled")|| teamName.includes("optOut")) return {
          status: CustomCommandStatus.Failure,
          message: `Illegal words in "${teamName}".`
        }
        const teamSet = new Set();
        for (const player of world.getAllPlayers()) {
          player.getTags().forEach(tag => {
            teamSet.add(normalizeName(tag).toLowerCase());
          });
        }
        if (teamSet.has(teamName.toLowerCase()) || (teamSet.has(teamName.substring(2).toLowerCase()) && teamName.includes("§"))) 
        return { status: CustomCommandStatus.Failure, 
          message: "team already exists" }
        let colorCode = colorMap.get(color);
        if (!colorCode) {
          colorCode = "§f";
        }
        system.run(() => {
          origin.sourceEntity.addTag("*"+colorCode+teamName);
          origin.sourceEntity.sendMessage(`You have successfully created ${colorCode}[${teamName}]§r`);
        })
        return { status: CustomCommandStatus.Success };
      }
  );
});
system.beforeEvents.startup.subscribe(({ customCommandRegistry }) => {
  customCommandRegistry.registerCommand(
      {
          name: "chat:add",
          description: "Adds an online player to your team",
          permissionLevel: CommandPermissionLevel.Any,
          cheatsRequired: false,
          mandatoryParameters: [
              { type: CustomCommandParamType.String, name: "teamName" },
              { type: CustomCommandParamType.String, name: "playerName" },
          ]
      },
      (origin, teamName, playerName) => {
        const player = origin.sourceEntity;
        if (!(player instanceof Player)) return { status: CustomCommandStatus.Failure, message: "Only players can run this command." };
        // the line below checks if the player has the leader tag for authentification
        const leaderTag = player.getTags().find((tag) => tag === ("*" + teamName) || (tag.startsWith("*§") && tag.substring(3) === teamName))
        if (!leaderTag) return {
          status: CustomCommandStatus.Failure,
          message: `You dont own [${teamName}] or it doesn't exist.`
        }
        const targetPlayer = searchPlayer(playerName);
        if (!targetPlayer) return {
          status: CustomCommandStatus.Failure,
          message: `Player "${playerName}" is not online.`
        }
        let colorCode = leaderTag.substring(1,3);
        if (!colorCode.includes("§")) {
          colorCode = "";
        }
        if (targetPlayer.hasTag(teamName) || targetPlayer.hasTag("*" + teamName)) // gng what does this even do bro 
        return { status: CustomCommandStatus.Failure, 
          message: `You are already in [${teamName}].` };
        system.run(() => {
          targetPlayer.addTag(leaderTag.substring(1));

          targetPlayer.sendMessage(`You have been added to ${colorCode}[${teamName}]§r.`);
          player.sendMessage(`§7§oYou have successfully added ${targetPlayer.name} to ${colorCode}[${teamName}]§r.`);
        })
        return { status: CustomCommandStatus.Success };
      }
  );
});
system.beforeEvents.startup.subscribe(({ customCommandRegistry }) => {
  customCommandRegistry.registerCommand(
      {
          name: "chat:remove",
          description: "Removes an online player to your team",
          permissionLevel: CommandPermissionLevel.Any,
          cheatsRequired: false,
          mandatoryParameters: [
              { type: CustomCommandParamType.String, name: "teamName" },
              { type: CustomCommandParamType.String, name: "playerName" },
          ]
      },
      (origin, teamName, playerName) => {
        const player = origin.sourceEntity;
        if (!(player instanceof Player)) return { status: CustomCommandStatus.Failure, message: "Only players can run this command." };
        const leaderTag = player.getTags().find((tag) => tag === ("*" + teamName) || (tag.startsWith("*§") && tag.substring(3) === teamName))
        if (!leaderTag) return {
          status: CustomCommandStatus.Failure,
          message: `You dont own [${teamName}] or it doesn't exist.`
        }
        const targetPlayer = searchPlayer(playerName);
        if (!targetPlayer) return {
          status: CustomCommandStatus.Failure,
          message: `Player "${playerName}" is not online.`
        }
        let colorCode = leaderTag.substring(1,3);
        
        if (!colorCode.includes("§")) {
          colorCode = "";
        }

        if (targetPlayer.hasTag("*"+colorCode+teamName)) return { 
          status: CustomCommandStatus.Failure, 
          message: `Target player is you. Use chat:leave [${teamName}] instead.` };
        if (!targetPlayer.hasTag(colorCode+teamName)) return { 
          status: CustomCommandStatus.Failure, 
          message: `Target player is not in [${teamName}].` };
        system.run(() => {
          targetPlayer.removeTag(leaderTag.substring(1));

          targetPlayer.sendMessage(`You have been removed from ${colorCode}[${teamName}].`);
          player.sendMessage(`You have successfully removed ${targetPlayer.name} from ${colorCode}[${teamName}]§r.`);
        })
        return { status: CustomCommandStatus.Success };
      }
  );
});
// team message command
system.beforeEvents.startup.subscribe(({ customCommandRegistry }) => {
  customCommandRegistry.registerCommand(
      {
          name: "chat:tm",
          description: "Sends a private message to your team",
          permissionLevel: CommandPermissionLevel.Any,
          cheatsRequired: false,
          mandatoryParameters: [
              { type: CustomCommandParamType.String, name: "teamName" },
              { type: CustomCommandParamType.String, name: "message" }
          ]
          
      },
      (origin, teamName, message) => {
        let playerList = [];
        let colorCode = "";
        for (const player of world.getAllPlayers()) {
          // check if §
          // normalize the 
          let teamTag = player.getTags().find((tag) => checkTag(tag) && normalizeName(tag).toLowerCase() === normalizeName(teamName).toLowerCase());
          
          if (teamTag) {
            playerList.push(player);
            if (teamTag.startsWith("*")) {
              colorCode = teamTag.substring(1,3); 
            } else  {
              colorCode = teamTag.substring(0,2);
            }
          }
        }
        let leaderStatus = origin.sourceEntity.getTags().find((tag) => (tag.startsWith("*§") && tag.substring(3) === teamName));
        if (!leaderStatus) {
          leaderStatus = "";
        } else {
          leaderStatus = "§l{TEAM LEADER} ";
        }
        
        if (playerList.length === 0) {
          return {
            status: CustomCommandStatus.Failure,
            message: `Team [${teamName}] isn't a valid team.`
          }
        }
        const teamList = playerList.map((player) => player.name).join(", ");
        system.run(() => {
          // origin.sourceEntity.sendMessage(`§7§oYou have successfully sent "${message}" to${colorCode} [${teamName}]§r Players sent to: ${teamList}`);
          playerList.forEach((player) => player.sendMessage(`${leaderStatus}<${origin.sourceEntity.name}>§r -> ${colorCode} [${teamName}]: ${message}`));
        })
        return { status: CustomCommandStatus.Success };
      }
  );
});

system.beforeEvents.startup.subscribe(({ customCommandRegistry }) => {
  customCommandRegistry.registerCommand(
      {
          name: "chat:leave",
          description: "Leave a specific team",
          permissionLevel: CommandPermissionLevel.Any,
          cheatsRequired: false,
          mandatoryParameters: [
              { type: CustomCommandParamType.String, name: "teamName" },
          ]
      },
      (origin, teamName) => {
        let player = origin.sourceEntity;
        if (!(player instanceof Player)) return{
          status: CustomCommandStatus.Failure,
          message: "Only players can run this command.",
        }
        let matchedTag = player.getTags().find((tag) => checkTag(tag) && normalizeName(tag).toLowerCase() === normalizeName(teamName).toLowerCase());
        const colorCode = matchedTag.substring(matchedTag.indexOf("§"),matchedTag.indexOf("§")+2);
        if (!matchedTag) return{
          status: CustomCommandStatus.Failure,
          message: `You aren't in [${teamName}].`,
        }
        const isLeader = matchedTag.startsWith("*");

        system.run(() => {
          if (isLeader) {
            for (const memPlayer of world.getAllPlayers()) {
              if (memPlayer.hasTag(matchedTag.substring(1))) {
                memPlayer.removeTag(matchedTag.substring(1));
                memPlayer.sendMessage(`Team has been disbanded by ${player.name}.`);
              }
            }
          } 
          player.removeTag(matchedTag);
          player.sendMessage(`You have successfully been removed from ${colorCode}[${teamName}]§r.`);
        })
        return { status: CustomCommandStatus.Success };
      }
  );
});

function checkTag(tag) {
  /*String -> Boolean
  Checks if it is a debug string => false as in invalid tag
  otherwise => valid team name = true
  */
 let returnV = true;
 const excludeTags = ["Enabled","optOut"];
 excludeTags.forEach((eTag) => {
  if ((tag.endsWith(eTag))) {
    returnV = false;
  }
 })
 return returnV;
}

system.beforeEvents.startup.subscribe(({ customCommandRegistry }) => {
  customCommandRegistry.registerCommand(
      {
          name: "chat:leaveall",
          description: "Leave all teams you are currently in",
          permissionLevel: CommandPermissionLevel.Any,
          cheatsRequired: false,
      },
      (origin) => {
        let player = origin.sourceEntity;
        if (!(player instanceof Player)) return{
          status: CustomCommandStatus.Failure,
          message: "Only players can run this command.",
        }
        const validTags = player.getTags().filter((tag) => checkTag(tag));
        if (validTags.length === 0) return{
          status: CustomCommandStatus.Failure,
          message: "You aren't in any teams.",
        }
        system.run(() => {
          for (const tag of validTags) {
            if (tag.startsWith("*")) {
              for (const memPlayer of world.getAllPlayers()) {
                if (memPlayer.hasTag(tag.substring(1))) {
                  memPlayer.removeTag(tag.substring(1));
                  memPlayer.sendMessage(`${tag.substring(1)} has been disbanded by ${player.name}.`);
                }
              }

            }
            player.removeTag(tag);
            player.sendMessage(`You have successfully been removed from ${tag}.`);
          }
          origin.sourceEntity.sendMessage(`You have successfully been removed from all teams.`);
        })
        return { status: CustomCommandStatus.Success };
      }
  );
});

system.beforeEvents.startup.subscribe(({ customCommandRegistry }) => {
  customCommandRegistry.registerCommand(
      {
          name: "chat:teamlist",
          description: "list all teams player is in",
          permissionLevel: CommandPermissionLevel.Any,
          cheatsRequired: false,
      },
      (origin) => {
        let player = origin.sourceEntity;
        if (!(player instanceof Player)) return{
          status: CustomCommandStatus.Failure,
          message: "Only players can run this command.",
        }
        let tagColor = new Map();
        /* !!! sorting alphabetically results in no color formatting when being printed
        basically we could create a map for each team and its respective color code
        the normalized team name would enter the key while the color code would be the value
        then we would sort the array
        then we would apply the color codes to the messages so that they are colored for the viewer
        */
        for (const tag of player.getTags()) {
          if (checkTag(tag)) {
            tagColor.set("["+tag.slice(0,tag.indexOf('§')) +tag.slice(tag.indexOf('§')+2) + "]§r",tag.slice(tag.indexOf('§'),tag.indexOf('§')+2));
          }     
        }
        if (tagColor.size === 0) return{
          status: CustomCommandStatus.Failure,
          message: "You are not in any teams.",
        }
        const sortedMap = new Map([...tagColor].sort((a, b) => a[0].localeCompare(b[0]))); // use 0 bc its sorting based off values (the names)
        const result = Array.from(sortedMap)
          .map(([key, value]) => `${value}${key}`) // since values are color codes, you would need to put values before keys
          .join(',');
        system.run(() => {
            origin.sourceEntity.sendMessage(`§o§7* are teams you the leader of:§r\n{${result}§r}`);
        })
        return { status: CustomCommandStatus.Success };
      }
  );
});

system.beforeEvents.startup.subscribe(({ customCommandRegistry }) => {
  customCommandRegistry.registerCommand(
      {
          name: "chat:listplayers",
          description: "list all players in team",
          permissionLevel: CommandPermissionLevel.Any,
          cheatsRequired: false,
          mandatoryParameters: [
              { type: CustomCommandParamType.String, name: "teamName"},
          ]
      },
      (origin,teamName) => {
        let player = origin.sourceEntity;
        if (!(player instanceof Player)) return{
          status: CustomCommandStatus.Failure,
          message: "Only players can run this command.",
        }
        let playerList = [];
        for (const player of world.getAllPlayers()) {
          if (player.getTags().find((tag) => normalizeName(tag) === teamName)) {
            playerList.push(player.name);
          }     
        }
        system.run(() => {
            origin.sourceEntity.sendMessage(`The players in team [${teamName}] are:\n${playerList}`);
        })
        return { status: CustomCommandStatus.Success };
      }
  );
});