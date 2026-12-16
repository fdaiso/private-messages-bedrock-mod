import {
    world,
    CommandPermissionLevel,
    CustomCommandStatus,
    CustomCommandParamType,
    system,
    Player
} from "@minecraft/server";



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
            if (!(player instanceof Player))  return {
                    status: CustomCommandStatus.Failure,
                    message: "Only players can run this command",
                };
            if (!colorhelp) {
              player.sendMessage(`§l=== Private Chat & Team Commands Help ===`);
              player.sendMessage("§e/chat:help §7- Displays this help menu");
              player.sendMessage("§e/chat:dm <target> <message> §7- Privately messages a player (surround your message in quotation marks if its multiple words. Ex. \"multiple word message\")");
              player.sendMessage("§e/chat:create <teamName> [color] §7- Creates a team with you as a leader with an optional color");
              player.sendMessage("§e/chat:add <teamName> <playerName> §7- Adds an online player to your team §o(Leaders only)§r§7");
              player.sendMessage("§e/chat:kick <teamName> <playerName> §7- Kicks an online player from your team §o(Leaders only)§r§7");
              player.sendMessage("§e/chat:tm <teamName> <message> §7- Sends a private message to your team (surround your message in quotation marks if its multiple words. Ex. \"multiple word message\")");
              player.sendMessage("§e/chat:leave <teamName> §7- Leaves a team §o(Disbands it if you're the leader)§r§7");
              player.sendMessage("§e/chat:leaveall §7- Leaves or disbands all teams you are in");
              player.sendMessage("§e/chat:teamlist §7- Lists your teams §o(* indicates you are the leader)§r§7");
              player.sendMessage("§e/chat:listplayers <teamName> §7- Lists online members in a team");
              
              player.sendMessage("§b§l--- Short Player Name Feature ---");
              player.sendMessage("§7Commands like §fchat:dm§7 and §fchat:add§7 feature smart lookup:");
              player.sendMessage("§7§fSuffix/Last Letter: §7If a player's name contains an underscore (e.g. §eplayer_a§7), you can type just §ea§7");
              player.sendMessage("§7§fDot Conversion: §7Typing a dot (§eA.2§7) automatically maps to parentheses for a player. (§eA(2)§7)");
            } else {
              player.sendMessage("§0Black §1Dark Blue §2Dark Green §3Dark Aqua §4Dark Red §5Dark Purple §6Gold §7Gray §8Dark Gray §9Blue §aGreen §bAqua §cRed §dLight Purple §eYellow §fWhite §gMinecoin Gold §hQuartz §iIron §jNetherite §mRedstone §nCopper §pMaterial Gold §qEmerald §sDiamond §tLapis §uAmethyst §vResin §wParty Blue");
            }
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
            const player = origin.sourceEntity;
            let searchName = targetPlayer.trim().toLowerCase();
            // find the online Player object matching the string
            const matchedPlayer = searchPlayer(targetPlayer);
            if (!matchedPlayer) {
              return {
                status: CustomCommandStatus.Failure,
                message: `Player "${searchName}" could not be found online`
              };
            }
            const senderName = origin.sourceEntity?.name ?? "Server";
    
            player.sendMessage(`§7§oSent "${message}" to <${matchedPlayer.name}>`);
            matchedPlayer.sendMessage(`§7[${senderName} -> You]: §f${message}`);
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

function parseData(str, index) {
  const array = JSON.parse(str);
  return array[index];
}

function returnTeamStatus(player, team) {
  const str = player.getDynamicProperty(team);
  const value = parseData(str,0);
  return value;
}

function returnColorCode(player, team) {
  const str = player.getDynamicProperty(team);
  const value = parseData(str,1);
  return value;
}

function returnTeamID(player, team) {
  const str = player.getDynamicProperty(team);
  const value = parseData(str,2);
  return value;
}

function returnWorldID(team) {
  const str = world.getDynamicProperty(team);
  const value = parseData(str,0);
  return value;
}

function returnTeamRoster(team) {
  const str = world.getDynamicProperty(team);
  const value = parseData(str,1);
  return value;
}

function generateID() {
  const base36 = "ABCDEFGHIJKLMNOPQRSTUVWXYZabcdefghijklmnopqrstuvwxyz1234567890";
  let id = "";
  let pos = "";
  for (let i=0; i<16;i++){
    pos = Math.ceil(Math.random()*63);
    id += base36.charAt(pos);
  }
  return id;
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
        // checks if team name already exists, the only check we need since nothing else is used to find teams
        if (world.getDynamicPropertyIds().includes(teamName))
          return { status: CustomCommandStatus.Failure, 
          message: "Team already exists" }
        const player = origin.sourceEntity;
        const teamID = generateID();
        const playerTeamArray = ["Leader",colorMap.get(color),teamID]; 
        const worldTeamArray = [teamID, [player.nameTag]]; 
        world.setDynamicProperty(teamName,JSON.stringify(worldTeamArray));
        player.setDynamicProperty(teamName,JSON.stringify(playerTeamArray));
        const colorCode = returnColorCode(player,teamName);

        player.sendMessage(`You have successfully created ${colorCode}[${teamName}]§r`);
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
        if (!(player instanceof Player)) return { status: CustomCommandStatus.Failure, message: "Only players can run this command" };
        if (!player.getDynamicProperty(teamName)) return {
          status: CustomCommandStatus.Failure,
          message: `[${teamName}] doesn't exist`
        }
        // [0] - member/leader, [1] = colorCode, [2] = uuid
        if (returnTeamStatus(player,teamName) !== "Leader") return {
          status: CustomCommandStatus.Failure,
          message: `You don't own [${teamName}]`
        }
        const targetPlayer = searchPlayer(playerName);
        if (!targetPlayer) return {
          status: CustomCommandStatus.Failure,
          message: `Player "${targetPlayer}" is not online`
        }
        
        if (targetPlayer.getDynamicProperty(teamName)) return {
          status: CustomCommandStatus.Failure, 
          message: `You are already in [${teamName}]` 
        };
        
        const memberTeamArray = ["Member",returnColorCode(player,teamName),returnTeamID(player,teamName)];
        const colorCode = returnColorCode(player,teamName);
        targetPlayer.setDynamicProperty(teamName,JSON.stringify(memberTeamArray));

        targetPlayer.sendMessage(`You have been added to ${colorCode}[${teamName}]§r`);
        player.sendMessage(`§7§oYou have successfully added ${targetPlayer.name} to ${colorCode}[${teamName}]§7§o.§r`);
        return { status: CustomCommandStatus.Success };
      }
  );
});
system.beforeEvents.startup.subscribe(({ customCommandRegistry }) => {
  customCommandRegistry.registerCommand(
      {
          name: "chat:kick",
          description: "Kicks an online player from your team",
          permissionLevel: CommandPermissionLevel.Any,
          cheatsRequired: false,
          mandatoryParameters: [
              { type: CustomCommandParamType.String, name: "teamName" },
              { type: CustomCommandParamType.String, name: "playerName" },
          ]
      },
      (origin, teamName, playerName) => {
        const player = origin.sourceEntity;

        if (!(player instanceof Player)) return { 
          status: CustomCommandStatus.Failure, 
          message: "Only players can run this command" 
        };

        if (!world.getDynamicProperty(teamName)) return { 
          status: CustomCommandStatus.Failure, 
          message: `[${teamName}] doesn't exist.` 
        };

        const leaderTag = returnTeamStatus(player,teamName);

        if (leaderTag !== "Leader") return {
          status: CustomCommandStatus.Failure,
          message: `You don't own [${teamName}]`
        }

        const targetPlayer = searchPlayer(playerName);

        if (!targetPlayer) return {
          status: CustomCommandStatus.Failure,
          message: `Player "${playerName}" is not online or doesn't exist`
        }

        const colorCode = returnColorCode(player,teamName);

        if (returnTeamStatus(targetPlayer,teamName) === "Leader") return { 
          status: CustomCommandStatus.Failure, 
          message: `Target player is you. Use chat:leave [${teamName}] instead` 
        };

        if (!targetPlayer.getDynamicProperty(teamName)) return { 
          status: CustomCommandStatus.Failure, 
          message: `Target player is not in [${teamName}]` 
        };

        targetPlayer.setDynamicProperty(teamName,undefined);
        targetPlayer.sendMessage(`You have been kicked from ${colorCode}[${teamName}]`);
        player.sendMessage(`You have successfully kicked ${targetPlayer.name} from ${colorCode}[${teamName}]§r`);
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
        const player = origin.sourceEntity;
        const worldTeamList = world.getDynamicPropertyIds();
        if (!player.getDynamicProperty(teamName)) return {
            status: CustomCommandStatus.Failure,
            message: `You aren't in team [${teamName}]`
          }
        if (!worldTeamList.includes(teamName)) return {
            status: CustomCommandStatus.Failure,
            message: `Team [${teamName}] isn't a valid team`
          }

        for (const targetPlayer of world.getAllPlayers()) {
          const targetPlayerTeamList = targetPlayer.getDynamicPropertyIds();

          if (targetPlayerTeamList.includes(teamName)) {
            playerList.push(targetPlayer);
          }
        }

        const leaderStatus = returnTeamStatus(player,teamName);
        let leaderAlert = "";
        const colorCode = returnColorCode(player,teamName);

        if (leaderStatus === "Leader") {
          leaderAlert = "§l{TEAM LEADER} ";
        }
        
        playerList.forEach((playerToMessage) => playerToMessage.sendMessage(`${leaderAlert}<${player.name}>§r -> ${colorCode} [${teamName}]: ${message}`));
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
        const player = origin.sourceEntity;
        if (!(player instanceof Player)) return{
          status: CustomCommandStatus.Failure,
          message: "Only players can run this command",
        }
        if (!player.getDynamicProperty(teamName)) return{
          status: CustomCommandStatus.Failure,
          message: `You aren't in [${teamName}]`,
        }
        const colorCode = returnColorCode(player,teamName);

        // checks if player does not have the leader tag
        if (returnTeamStatus(player,teamName) === "Leader") {
          for (const targetPlayer of world.getAllPlayers()) {
            if (targetPlayer.getDynamicProperty(teamName)) {
              targetPlayer.setDynamicProperty(teamName,undefined);
              world.setDynamicProperty(teamName,undefined);
              targetPlayer.sendMessage(`${colorCode}[${teamName}]§r has been disbanded by ${player.name}`);
            }
          }
        } 
        player.setDynamicProperty(teamName,undefined);
        player.sendMessage(`You have successfully been removed from ${colorCode}[${teamName}]§r`);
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
        const player = origin.sourceEntity;
        if (!(player instanceof Player)) return {
          status: CustomCommandStatus.Failure,
          message: "Only players can run this command",
        }
        const teamList = player.getDynamicPropertyIds();
        if (teamList.length === 0) return {
          status: CustomCommandStatus.Failure,
          message: "You aren't in any teams",
        }
        let colorCode = "";

        for (const teamName of teamList) {
          // checks for leader status
          if (returnTeamStatus(player,teamName) === "Leader") {
            colorCode = returnColorCode(player,teamName);
            for (const targetPlayer of world.getAllPlayers()) {
              if (targetPlayer.getDynamicProperty(teamName)) {
                targetPlayer.setDynamicProperty(teamName,undefined);
                world.setDynamicProperty(teamName,undefined);
                targetPlayer.sendMessage(`${colorCode}[${teamName}]§r has been disbanded by ${player.name}`);
              }
            }

          }
          player.setDynamicProperty(teamName,undefined);
          player.sendMessage(`You have successfully been removed from ${colorCode}[${teamName}]§r`);
        }
        player.sendMessage(`You have successfully been removed from all teams`);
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
        const player = origin.sourceEntity;
        if (!(player instanceof Player)) return{
          status: CustomCommandStatus.Failure,
          message: "Only players can run this command",
        }
        let teamMap = new Map();
        /* !!! sorting alphabetically results in no color formatting when being printed
        basically we could create a map for each team and its respective color code
        the normalized team name would enter the key while the color code would be the value
        then we would sort the array
        then we would apply the color codes to the messages so that they are colored for the viewer
        */
       let teamLeaderSymbol = "";
        for (const teamName of player.getDynamicPropertyIds()) {
          teamLeaderSymbol = "";
          if (JSON.parse(returnTeamStatus(player,teamName) === "Leader")) {
            teamLeaderSymbol = "*";
          }
          teamMap.set("["+teamLeaderSymbol+teamName+"]§r",returnColorCode(player,teamName));
        }
        if (teamMap.size === 0) return{
          status: CustomCommandStatus.Failure,
          message: "You are not in any teams",
        }
        const sortedMap = new Map([...teamMap].sort((a, b) => a[0].localeCompare(b[0]))); // use 0 bc its sorting based off values (the names)
        const result = Array.from(sortedMap)
          .map(([key, value]) => `${value}${key}`) // since values are color codes, you would need to put values before keys
          .join(',');
        player.sendMessage(`§o§7* are teams you the leader of:§r\n{${result}§r}`);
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
        const player = origin.sourceEntity;
        if (!player.getDynamicProperty(teamName)) return{
          status: CustomCommandStatus.Failure,
          message: `You are not in team [${teamName}]`,
        }
        if (!(player instanceof Player)) return{
          status: CustomCommandStatus.Failure,
          message: "Only players can run this command",
        }
        let playerList = [];
        for (const targetPlayer of world.getAllPlayers()) {
          if (targetPlayer.getDynamicProperty(teamName)) {
            playerList.push(targetPlayer.name);
          }     
        }
        player.sendMessage(`Players in team ${JSON.parse(player.getDynamicProperty(teamName))[1]}[${teamName}]§r:\n${playerList}`);
        return { status: CustomCommandStatus.Success };
      }
  );
});

world.afterEvents.playerSpawn.subscribe((eventData) => {
  let { player } = eventData;

  const playerTeamNameArray = player.getDynamicPropertyIds();
  const worldTeamNameArray = world.getDynamicPropertyIds();

  const worldTeamIDArray = [];
  for (const teamName of worldTeamNameArray) {
    worldTeamIDArray.push(JSON.parse(world.getDynamicProperty(teamName))[0]);
  }

  const playerTeamIDArray = [];
  for (const teamName of playerTeamNameArray) {
    playerTeamIDArray.push(returnTeamID(player,teamName));
  }
  // add all ids to remove in a single list to allow for them to be removed all at once and prevent errors with race conditions
  const idsToRemove = [];
  for (const id of playerTeamIDArray) {
    if (!worldTeamIDArray.includes(id)) {
      idsToRemove.push(id);
    }
  }

  // removes them all at once
  system.runTimeout(() => {
    for (const id of idsToRemove) {
      const teamToRemove = player.getDynamicPropertyIds().find((teamNameToFind) => 
        returnTeamID(player,teamNameToFind) === id
      );

      if (teamToRemove) {
        const teamData = JSON.parse(player.getDynamicProperty(teamToRemove));
        player.setDynamicProperty(teamToRemove, undefined);
        player.sendMessage(`${teamData[1]}[${teamToRemove}]§r was disbanded while you were offline`);
      }
    }
  }, 60)
});
