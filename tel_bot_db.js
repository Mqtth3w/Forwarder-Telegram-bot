/**
 * @fileoverview This script handle a Telegram support bot to be contacted anonymously.
 *
 * @author Mqtth3w https://github.com/Mqtth3w/
 * @license GPL-3.0+ https://github.com/Mqtth3w/Forwarder-Telegram-bot/blob/main/LICENSE
 *
 */
// "Const"
const nick = "Mqtth3w"; // Change it with your nickname (NOT something linkable to you or your identity)
let susp_info = "Sorry, the service is temporarily suspended.";
const user_guide = "https://github.com/Mqtth3w/Forwarder-Telegram-bot/tree/main#user-guide";
const faq = "https://github.com/Mqtth3w/Forwarder-Telegram-bot/tree/main#faq";
const supportMessage =  "Crypto: \n BTC - bc1qmghylewphuxsd7khyn2pkpakmewyjm9qjfqkjt \n Network: Bitcoin \n\n" +
						"Contact me for different assests. \n\n" +
						"Sponsor: \n GitHub sponsor - https://github.com/sponsors/Mqtth3w, you can also sponsor just one time. \n\n" + 
						"Buy me a pizza - https://buymeacoffee.com/mqtth3w \n\n" +
						"liberapay sponsor - https://liberapay.com/mqtth3w \n\n" +
						"Donate to support my projects.";
// Default state
let suspended = false;
let custom_susp = "";
let pinned_usr = "";
let pc_user = true; // protect_content: If true protects the contents
let pc_dest = false; // of the sent message from forwarding and saving
let silent_user = false; // If true the user will receive the notifications without sound
let silent_dest = false;

/**
 * Sends a text message to a specified user via a Telegram bot.
 *
 * @param {string} url - The root URL for the Telegram bot API, e.g., `https://api.telegram.org/bot<token>/`.
 * @param {number|string} cId - The chat ID of the user to send the message to.
 * @param {string} txt - The text message to be sent.
 * @param {boolean} [pc=true] - Whether to protect the content of the message. Defaults to true.
 * @param {boolean} [s=false] - If true, disables notification for the message. Defaults to false.
 * @param {object} [keyboard] - An inline keyboard with buttons to show under the message.
 * @returns {Promise<any>} - This function return the Telegram response after sendMessage API.
 */
async function sendMessage(url, cId, txt, pc = true, s = false, keyboard) {
	let payload = {
		chat_id: cId,
		text: txt,
		protect_content: pc,
		disable_notification: s,
	};
	if (keyboard) {
		payload.reply_markup = { inline_keyboard: [] };
		if (keyboard?.inline_keyboard) {
			payload.reply_markup.inline_keyboard.push(...keyboard.inline_keyboard);
		}
	}
	const response = await fetch(url + 'sendMessage', {
		method: "POST",
		headers: {
			"Content-Type": "application/json",
		},
		body: JSON.stringify(payload),
	});
	const data = await response.json();
	return data.result || data;
};


/**
 * Create and return the inline kayboard for messages.
 *
 * @param {number|string} [prf=null] - The chat ID of the user to show their profile or block.
 * @param {number|string} [cId=null] - The chat ID of the user to pin/unpin/delete the messages in that chat.
 * @param {number|string} [mId=null] - The message ID of the message to be pinned/unpinned/deleted.
 * @param {boolean} [pu=false] - Wheter to show the pin/unpin message buttons.
 * @param {boolean} [d=false] - Wheter to show the delete message button.
 * @param {boolean} [bu=false] - Wheter to show the block/unblock buttons.
 * @returns {object} - This function return an inline keyboard with buttons (userprofile/block/unblock/pin/unpin/delete).
 */
function messageActionsKeyboard(prf = null, cId = null, mId = null, pu = false, d = false, bu = false) {
	let keyboard = { inline_keyboard: [] };
	if (prf) {
		keyboard.inline_keyboard.push([
			{
				text: "User Profile",
				url: `tg://user?id=${prf}`,
			}
		]);
	}
	if (bu) {
		keyboard.inline_keyboard.push(
			[
				{
					text: "Block",
					callback_data: `block:${prf}`,
				},
				{
					text: "Unblock",
					callback_data: `unblock:${prf}`,
				}
			]
		);
	}
	if (pu) {
		keyboard.inline_keyboard.push(
			[
				{
					text: "Pin",
					callback_data: `pin:${cId}:${mId}`,
				},
				{
					text: "Unpin",
					callback_data: `unpin:${cId}:${mId}`,
				}
			]
		);
	}
	if (d) {
		keyboard.inline_keyboard.push(
			[
				{
					text: "Delete",
					callback_data: `delete:${cId}:${mId}`,
				}
			]
		);
	}
	return keyboard;
}

/**
 * Delete a text message by ID, sent via a Telegram bot.
 *
 * @param {string} url - The root URL for the Telegram bot API, e.g., `https://api.telegram.org/bot<token>/`.
 * @param {number|string} cId - The chat ID of the user target chat to delete the message.
 * @param {number} mId - The text message ID to be deleted.
 * @returns {Promise<any>} - This function return the Telegram response after deleteMessage API.
 */
async function deleteMessage(url, cId, mId) {
	let payload = {
		chat_id: cId,
		message_id: mId,
	};
	const response = await fetch(url + 'deleteMessage', {
		method: "POST",
		headers: {
			"Content-Type": "application/json",
		},
		body: JSON.stringify(payload),
	}); 
	const data = await response.json();
	return data.result || data;
};

/**
 * Forwards any type of message to a specified user via a Telegram bot.
 *
 * @param {string} url - The root URL for the Telegram bot API, e.g., `https://api.telegram.org/bot<token>/`.
 * @param {number|string} cId - The chat ID of the user to send the message to.
 * @param {number|string} fcId - The chat ID of the user who sent the message to be forwarded.
 * @param {number} mId - The message ID of the message to be forwarded.
 * @param {boolean} [pc=true] - Whether to protect the content of the message. Defaults to true.
 * @param {boolean} [s=false] - If true, disables notification for the message. Defaults to false.
 * @returns {Promise<any>} - This function return the Telegram response after forwardMessage API.
 */
async function forwardMessage(url, cId, fcId, mId, pc = true, s = false) {
	let payload = {
		chat_id: cId,
		from_chat_id: fcId,
		message_id: mId,
		protect_content: pc,
		disable_notification: s,
	};
	const response = await fetch(url + 'forwardMessage', {
		method: "POST",
		headers: {
			"Content-Type": "application/json",
		},
		body: JSON.stringify(payload),
	});
	const data = await response.json();
	return data;
};

/**
 * Sends a formatted message with user details to a specified destination.
 * The function splits the users into batches of 10 to avoid message length limitations.
 *
 * @param {string} url - The root URL for the Telegram bot API, e.g., `https://api.telegram.org/bot<token>/`.
 * @param {number|string} dest - The chat ID of the destination where the message will be sent.
 * @param {Array<Object>} res - An array of user objects containing user information to be formatted and sent.
 * @param {boolean} [pc=true] - Whether to protect the content of the message. Defaults to true.
 * @param {boolean} [s=false] - If true, disables notification for the message. Defaults to false.
 * @returns {Promise<void>} - This function does not return a value.
 */
async function sendFormatMessage(url, dest, res, pc = true, s = false) {
	if (res.length === 0) {
		await sendMessage(url, dest, "No users.", pc);
		return;
	}
	let total = 0;
	let total_blocked = 0;
	let message = "";
	const batchSize = 10;
	for (let i = 0; i < res.length; i++) {
		const user = res[i];
		let username = user.username ? `@${user.username}` : ``;
		total++;
		if (user.isblocked === "true") {
			total_blocked++;
		}
		message += `ID: ${user.id}\n` +
			`name: ${user.name}\n` +
            `surname: ${user.surname}\n` +
            `username: ${username}\n` +
            `start_date: ${user.start_date}\n` +
            `isblocked: ${user.isblocked}\n` +
			`language_code: ${user.language_code}\n` +
			`is_bot: ${user.is_bot}\n\n`;
		if ((total % batchSize === 0) || (i === res.length - 1)) {
			if (i === res.length - 1) {
				message += `total: ${total}.\ntotal blocked: ${total_blocked}.`;
			}
			await sendMessage(url, dest, message, pc, s);
			message = ""; 
		}
    }
};

/**
 * Pin the specified message in the specified chat if the message exists.
 *
 * @param {string} url - The root URL for the Telegram bot API, e.g., `https://api.telegram.org/bot<token>/`.
 * @param {number|string} cId - The chat ID of the user to pin the message in that chat.
 * @param {number} mId - The message ID of the message to be pinned.
 * @param {boolean} [dn=false] - Whether to disable the pinned message notification. Defaults to false.
 * @returns {Promise<any>} - This function return the Telegram response after pinChatMessage API.
 */
async function pinChatMessage(url, cId, mId, dn = false) {
	let payload = {
		chat_id: cId,
		message_id: mId,
		disable_notification: dn,
	};
	const response = await fetch(url + 'pinChatMessage', {
		method: "POST",
		headers: {
			"Content-Type": "application/json",
		},
		body: JSON.stringify(payload),
	});
	const data = await response.json();
	return data.result || data;
};

/**
 * Unpin the specified message in the specified chat if the message exists and is pinned.
 *
 * @param {string} url - The root URL for the Telegram bot API, e.g., `https://api.telegram.org/bot<token>/`.
 * @param {number|string} cId - The chat ID of the user to unpin the message in that chat.
 * @returns {Promise<any>} - This function return the Telegram response after pinChatMessage API.
 */
async function unpinChatMessage(url, cId, mId) {
	let payload = {
		chat_id: cId,
		message_id: mId,
	};
	const response = await fetch(url + 'unpinChatMessage', {
		method: "POST",
		headers: {
			"Content-Type": "application/json",
		},
		body: JSON.stringify(payload),
	});
	const data = await response.json();
	return data.result || data;
};

/**
 * Unpin all messages in the specified chat if there are pinned messages.
 *
 * @param {string} url - The root URL for the Telegram bot API, e.g., `https://api.telegram.org/bot<token>/`.
 * @param {number|string} cId - The chat ID of the user to unpin the message in that chat.
 * @returns {Promise<void>} - This function does not return a value.
 */
async function unpinAllChatMessages(url, cId) {
	let payload = {
		chat_id: cId,
	};
	await fetch(url + 'unpinAllChatMessages', {
		method: "POST",
		headers: {
			"Content-Type": "application/json",
		},
		body: JSON.stringify(payload),
	});
};

/**
 * Sends a broadcast message to a list of users, handling errors and avoiding rate limits.
 * If an error occurs while sending a message to a user, it sends an error notification to the specified destination.
 *
 * @param {string} url - The root URL for the Telegram bot API, e.g., `https://api.telegram.org/bot<token>/`.
 * @param {number|string} dest - The chat ID of the destination where the error message will be sent in case of an issue.
 * @param {string} msg - The message to be sent to each user.
 * @param {Array<number|string>} users - An array of user IDs to whom the message will be sent.
 * @param {boolean} [pc=true] - Whether to protect the content of the message. Defaults to true.
 * @param {boolean} [s=false] - If true, disables notification for the message. Defaults to false.
 * @returns {Promise<void>} - This function does not return a value.
 */
async function sendBroadcastMessage(url, dest, msg, users, pc = true, s = false) {
    for (const userId of users) {
        try {
            await sendMessage(url, userId, msg, pc, s);
            await new Promise(resolve => setTimeout(resolve, 33)); // Avoid hitting rate limits (30 messages/second)
        } catch (err) {
            await sendMessage(url, dest, `An error occurred while broadcasting to the user ${userId}: ${err}.`, pc, s, messageActionsKeyboard(userId));
        }
    }
};

/**
 * Sends a media message (photo, sticker, document, video, animation, audio, voice, location, or contact) to a specified chat.
 * The function determines the media type based on the message structure and sends the appropriate media type.
 * 
 * @param {string} url - The root URL for the Telegram bot API, e.g., `https://api.telegram.org/bot<token>/`.
 * @param {Object} msg - The message object containing the media or data to be sent.
 * @param {number|string} dest - The chat ID of the destination where the status message will be sent.
 * @param {number|string} cId - The chat ID of the user who will receive the media.
 * @param {boolean} [pc=true] - Whether to protect the content of the message (user side). Defaults to true.
 * @param {boolean} [pc_d=false] - Whether to protect the content of the status message (dest side). Defaults to false.
 * @param {boolean} [s=false] - If true, disables notification for the media message (user side). Defaults to false.
 * @param {boolean} [s_d=false] - If true, disables notification for the status message (dest side). Defaults to false.
 * @returns {Promise<void>} - This function does not return a value.
 */
async function sendMedia(url, msg, dest, cId, pc = true, pc_d = false, s = false, s_d = false) {
	let method = "";
	let method2 = "";
	let methodr = "";
	let fileId = "";
	let payload = { chat_id: cId, protect_content: pc, disable_notification: s };
	if (msg.photo) {
		method = "sendPhoto";
		method2 = "photo";
		methodr = "Photo";
		fileId = msg.photo[msg.photo.length - 1].file_id;
	}
	else if (msg.sticker) {
		method = "sendSticker";
		method2 = "sticker";
		methodr = "Sticker";
		fileId = msg.sticker.file_id;
	}
	else if (msg.document) {
		method = "sendDocument";
		method2 = "document";
		methodr = "Document";
		fileId = msg.document.file_id;
	}
	else if (msg.video) {
		method = "sendVideo";
		method2 = "video";
		methodr = "Video";
		fileId = msg.video.file_id;
	} 
	else if (msg.animation) {
		method = "sendAnimation";
		method2 = "animation";
		methodr = "Animation";
		fileId = msg.animation.file_id;
	}
	else if (msg.audio) {
		method = "sendAudio";
		method2 = "audio";
		methodr = "Audio";
		fileId = msg.audio.file_id;
	}
	else if (msg.voice) {
		method = "sendVoice";
		method2 = "voice";
		methodr = "Voice";
		fileId = msg.voice.file_id;
	}
	else if (msg.location) {
		method = "sendLocation";
		methodr = "Location";
		payload.latitude = msg.location.latitude;
		payload.longitude = msg.location.longitude;
	}
	else if (msg.contact) {
        method = "sendContact";
        methodr = "Contact";
        payload.phone_number = msg.contact.phone_number;
        payload.first_name = msg.contact.first_name;
        if (msg.contact.last_name) payload.last_name = msg.contact.last_name;
    }
	else {
		await sendMessage(url, dest, `Unexpected data, reply not sent.`, pc_d, s_d);
		return;
	}

	if (!msg.location && !msg.contact) {
		payload[method2] = fileId;
	}

	const response = await fetch(url + `${method}`, {
		method: "POST",
		headers: {
			"Content-Type": "application/json",
		},
		body: JSON.stringify(payload),
	});
	const data = await response.json();
	await sendMessage(url, dest, `${methodr} sent to ${cId}.`, pc_d, s_d, messageActionsKeyboard(cId, cId, data.result.message_id, true, true));
};

/**
 * Get the current state from the database. If the state does not exist, insert the default state.
 * 
 * @param {string} url - The root URL for the Telegram bot API, e.g., `https://api.telegram.org/bot<token>/`.
 * @param {object} db - The database connection object.
 * @param {number|string} dest - The chat ID of the destination where the error message will be sent in case of an issue.
 * @param {boolean} [pc=false] - Whether to protect the content of the error message. Defaults to false.
 * @param {boolean} [s=false] - Whether to sende the message with no sound. Defaults to false.
 * @returns {Promise<void>} - This function does not return a value.
 */
async function getCurrentState(url, db, dest, pc = false, s = false) {
    try {
        const { results } = await db.prepare("SELECT * FROM state").all();
        if (results && results.length === 0) {
            await db.prepare(`
                INSERT INTO state (suspended, custom_susp, pinned_usr, pc_user, pc_dest, silent_user, silent_dest)
                VALUES (?, ?, ?, ?, ?, ?, ?)
            `).bind(suspended.toString(), custom_susp, pinned_usr, pc_user.toString(), pc_dest.toString(), silent_user.toString(), silent_dest.toString()).run();
        }
		else {
            suspended = results[0]?.suspended === "true" ? true : (results[0]?.suspended === "false" ? false : suspended);
			custom_susp = results[0]?.custom_susp ?? custom_susp;
			pinned_usr = results[0]?.pinned_usr ?? pinned_usr;
			pc_user = results[0]?.pc_user === "true" ? true : (results[0]?.pc_user === "false" ? false : pc_user);
			pc_dest = results[0]?.pc_dest === "true" ? true : (results[0]?.pc_dest === "false" ? false : pc_dest);
			silent_user = results[0]?.silent_user === "true" ? true : (results[0]?.silent_user === "false" ? false : silent_user);
			silent_dest = results[0]?.silent_dest === "true" ? true : (results[0]?.silent_dest === "false" ? false : silent_dest);
        }
    } catch (err) {
        await sendMessage(url, dest, `An error occurred while getting the current state: ${err}.`, pc, s);
    }
};

/**
 * Update the current state in the database.
 * 
 * @param {string} url - The root URL for the Telegram bot API, e.g., `https://api.telegram.org/bot<token>/`.
 * @param {object} db - The database connection object.
 * @param {number|string} dest - The chat ID of the destination where the error message will be sent in case of an issue.
 * @param {boolean} [pc=false] - Whether to protect the content of the error message. Defaults to false.
 * @param {boolean} [s=false] - Whether to sende the message with no sound. Defaults to false.
 * @returns {Promise<void>} - This function does not return a value.
 */
async function updateCurrentState(url, db, dest, pc = false, s = false) {
    try {
        await db.prepare(`UPDATE state
            SET suspended = ?, custom_susp = ?, pinned_usr = ?, pc_user = ?, pc_dest = ?, silent_user = ?, silent_dest = ?;`
			).bind(suspended.toString(), custom_susp, pinned_usr, pc_user.toString(), pc_dest.toString(), silent_user.toString(), silent_dest.toString()).run();
    } catch (err) {
        await sendMessage(url, dest, `An error occurred while updating the current state: ${err}.`, pc, s);
    }
};

/**
 * Block or unblock a user in the database.
 *
 * @param {string} url - The root URL for the Telegram bot API, e.g., `https://api.telegram.org/bot<token>/`.
 * @param {object} db - The database connection object.
 * @param {number|string} dest - The chat ID of the destination where the error message will be sent in case of an issue.
 * @param {number|string} userId - User ID to update.
 * @param {boolean} block - true to block, false to unblock.
 * @param {boolean} [isButton=false] - Wheter to inform @dest with a message.
 * @param {boolean} [pc=false] - Whether to protect the content of the error message. Defaults to false.
 * @param {boolean} [s=false] - Whether to sende the message with no sound. Defaults to false.
 * @returns {Promise<string>} This function returns the result message.
 */
async function setUserBlockStatus(url, db, dest, userId, block, isButton = false, pc = false, s = false) {
    const status = block ? "blocked" : "unblocked";
    try {
        const result = await db.prepare("UPDATE users SET isblocked = ? WHERE id = ?")
            .bind(block.toString(), userId)
            .run();
		if (result.meta.changes === 0) {
            const errorMessage = `User ${userId} does not exist.`;
            if (!isButton) {
                await sendMessage(url, dest, errorMessage, pc, s);
            }
            return errorMessage;
        }
		if (!isButton) {
			await sendMessage(url, dest, `User ${userId} ${status}.`, pc, s, messageActionsKeyboard(userId, null, null, false, false, true));
		}
		return `User ${status}. if ${!block ? "blocked" : "unblocked"}.`;
    } catch (err) {
        await sendMessage(url, dest, `An error occurred while saving the ${status} user: ${err}.`, pc, s, messageActionsKeyboard(userId));
		return "An error occurred while saving the user blocked status.";
    }
}

/**
 * Handles incoming requests to the Cloudflare Worker.
 * 
 * @param {Request} request - The HTTP request object representing the incoming request.
 * @param {ExecutionContext} env - The environment object containing runtime information, such as bindings.
 * @param {ExecutionContext} ctx - The execution context used to run background tasks with waitUntil().
 * @returns {Promise<Response>} A Promise that resolves to a Response object, which will be returned as the response to the incoming request.
 */
export default {
	async fetch(request, env, ctx) {
		const secret_token = request.headers.get("X-Telegram-Bot-Api-Secret-Token");
		if (secret_token !== env.SECRET_TOKEN) {
			return new Response("Authentication Failed.", { status: 403 });
		}
		if (request.method === "POST") {
			let url = `https://api.telegram.org/bot${env.API_KEY}/`;
			const payload = await request.json();
			if ('message' in payload && payload.message.pinned_message) {
				const chatId = String(payload.message.chat.id);
				const pinnedMessageId = payload.message.pinned_message.message_id;
				if (chatId !== String(env.DESTINATION)) {
					await getCurrentState(url, env.db, env.DESTINATION, pc_dest, silent_dest);
					const first_name = payload.message.from.first_name;
					const last_name = payload.message.from.last_name;
					const username = payload.message.from.username;
					const user = `${first_name} ${last_name}`.trim();
					const info = `${chatId}  ${user}${username ? ` @${username}` : ""}`;
					const lang = payload.message.from.language_code;
					const is_bot = payload.message.from.is_bot.toString();
					let extraInfo = `language_code:${lang} is_bot:${is_bot}`;
					await sendMessage(url, env.DESTINATION, `${info} ${extraInfo} pinned the following message.`, pc_dest, silent_dest, messageActionsKeyboard(chatId));
					const result = await forwardMessage(url, env.DESTINATION, chatId, pinnedMessageId, pc_dest, silent_dest);
					if (!result.ok) {
						await sendMessage(url, env.DESTINATION, "The user pinned a message sent by you with protect content active. Then it cannot be forwarded.", pc_dest, silent_dest);
					}
				}
			}
			else if ('callback_query' in payload) {
				const callback = payload.callback_query;
				let answerText = "";
				try {
					// Only the destination is allowed to use these buttons.
					if (
						String(callback.from.id) !== String(env.DESTINATION) ||
						String(callback.message?.chat?.id) !== String(env.DESTINATION)
					) {
						throw new Error("Unauthorized.");
					}
					const parts = (callback.data || "").split(":");
					const action = parts[0];
					const chatId = parts[1];
					const messageId = parts[2];
					if (["block", "unblock"].includes(action)) {
						answerText = await setUserBlockStatus(url, env.db, env.DESTINATION, chatId, action === "block", true, pc_dest, silent_dest);
					}
					else if (["pin", "unpin", "delete"].includes(action)) {
						if (action === "pin") {
							await pinChatMessage(url, chatId, messageId);
							answerText = "Message pinned, if exists.";
						}
						else if (action === "unpin") {
							await unpinChatMessage(url, chatId, messageId);
							answerText = "Message unpinned, if exists.";
						}
						else if (action === "delete") {
							await deleteMessage(url, chatId, messageId);
							answerText = "Message deleted, if exists.";
						}
					}
				}
				catch (err) {
					answerText = `Error: ${err.message || err}`;
				}
				await fetch(url + "answerCallbackQuery", {
					method: "POST",
					headers: {
						"Content-Type": "application/json",
					},
					body: JSON.stringify({
						callback_query_id: callback.id,
						text: answerText,
						show_alert: false,
					}),
				});
			}
			else if ('message' in payload) {
				await getCurrentState(url, env.db, env.DESTINATION, pc_dest, silent_dest);
				let chatId = payload.message.chat.id.toString();
				const messageId = payload.message.message_id;
				const text = payload.message.text || "";
				if (chatId === env.DESTINATION) {
					let command = text.split(" ")[0];
					if ('reply_to_message' in payload.message) {
						// Send reply, get first the original sender id
						let infoSender = payload.message.reply_to_message.text || "";
						let infoArr = infoSender.split(" ");
						const senderId = infoArr[0];
						if (senderId && Number(senderId) > 0) {
							if (command === "/del") {
								let infoDel = text.split(" ");
								if (infoDel[1] && Number(infoDel[1]) > 0) {
									await deleteMessage(url, senderId, Number(infoDel[1]));
									await sendMessage(url, env.DESTINATION, `Message ${infoDel[1]} deleted if present from chat ${senderId}.`, pc_dest, silent_dest, messageActionsKeyboard(senderId));
								}
								else {
									await sendMessage(url, env.DESTINATION, "Invalid User ID. Then, it is not possible to delete the message.", pc_dest, silent_dest);
								}
							} else {
								if (text) {
									const sentMessage = await sendMessage(url, senderId, text, pc_user, silent_user);
									await sendMessage(url, env.DESTINATION, `Reply sent to ${senderId}.`, pc_dest, silent_dest, messageActionsKeyboard(senderId, senderId, sentMessage.message_id, true, true));
								}
								else {
									await sendMedia(url, payload.message, env.DESTINATION, senderId, pc_user, pc_dest, silent_user, silent_dest);
								}
							}
						}
						else {
							await sendMessage(url, env.DESTINATION, "To reply a specified user, reply only to messages starting with an user ID or pin a user.", pc_dest, silent_dest);
						}
					}
					else if (command === "/start") {
						await sendMessage(url, env.DESTINATION, "Hello, chief!", pc_dest, silent_dest);
					}
					else if (command === "/block" || command === "/unblock") {
						let infoBlock = text.split(" "); // Check if they are already blocked may be expensive
						if (infoBlock[1] && Number(infoBlock[1]) > 0) {
							await setUserBlockStatus(url, env.db, env.DESTINATION, infoBlock[1], command === "/block", false, pc_dest, silent_dest);
						}
						else {
							await sendMessage(url, env.DESTINATION, "Invalid User ID.", pc_dest, silent_dest);
						}
					}
					else if (command === "/suspend") {
						let firstSpaceIndex = text.indexOf(' ');
						if (firstSpaceIndex !== -1) {
							custom_susp = text.slice(firstSpaceIndex + 1);
						}
						else {
							custom_susp = "";
						}
						suspended = true;
						await updateCurrentState(url, env.db, env.DESTINATION, pc_dest, silent_dest);
						await sendMessage(url, env.DESTINATION, "Service suspended.", pc_dest, silent_dest);
					}
					else if (command === "/unsuspend") {
						suspended = false;
						custom_susp = "";
						await updateCurrentState(url, env.db, env.DESTINATION, pc_dest, silent_dest);
						await sendMessage(url, env.DESTINATION, "Service unsuspended.", pc_dest, silent_dest);
					}
					else if (command === "/help") {
						await sendMessage(url, env.DESTINATION, `User guide: ${user_guide}. FAQ: ${faq}.`, pc_dest, silent_dest);
					}
					else if (command === "/blocked") {
						try {
							const { results } = await env.db.prepare("SELECT * FROM users WHERE isblocked = ?")
								.bind("true").all();
							await sendFormatMessage(url, env.DESTINATION, results, pc_dest, silent_dest);
						} catch (err) {
							await sendMessage(url, env.DESTINATION, `An error occurred while getting the blocked users: ${err}.`, pc_dest, silent_dest);
						}
					}
					else if (command === "/pin") {
						let infoBlock = text.split(" ");
						if (infoBlock[1] && Number(infoBlock[1]) > 0) {
							pinned_usr = infoBlock[1];
							await updateCurrentState(url, env.db, env.DESTINATION, pc_dest, silent_dest);
							await sendMessage(url, env.DESTINATION, `User ${pinned_usr} pinned.`, pc_dest, silent_dest, messageActionsKeyboard(pinned_usr));
						}
						else {
							await sendMessage(url, env.DESTINATION, "Invalid User ID.", pc_dest, silent_dest);
						}
					}
					else if (command === "/unpin") {
						let msg = `User ${pinned_usr} unpinned.`;
						let ex_pinned = pinned_usr;
						pinned_usr = "";
						await updateCurrentState(url, env.db, env.DESTINATION, pc_dest, silent_dest);
						await sendMessage(url, env.DESTINATION, msg, pc_dest, silent_dest, messageActionsKeyboard(ex_pinned));
					}
					else if (command === "/show") {
						let infoBlock = text.split(" ");
						if (infoBlock[1] && Number(infoBlock[1]) > 0) {
							await sendMessage(url, env.DESTINATION, `User ${infoBlock[1]}.`, pc_dest, silent_dest, messageActionsKeyboard(infoBlock[1], null, null, false, false, true));
						}
						else {
							await sendMessage(url, env.DESTINATION, "Invalid User ID.", pc_dest, silent_dest);
						}
					}
					else if (command === "/history") {
						try {
							const { results } = await env.db.prepare("SELECT * FROM users").all();
							await sendFormatMessage(url, env.DESTINATION, results, pc_dest, silent_dest);
						} catch (err) {
							await sendMessage(url, env.DESTINATION, `An error occurred while getting the users: ${err}.`, pc_dest, silent_dest);
						}
					}
					else if (command === "/delete") {
						let infoBlock = text.split(" ");
						if (infoBlock[1] && Number(infoBlock[1]) > 0) {
							try {
								await env.db.prepare("DELETE FROM users WHERE id = ?").bind(infoBlock[1]).run();
								await sendMessage(url, env.DESTINATION, `User ${infoBlock[1]} deleted (if exist).`, pc_dest, silent_dest, messageActionsKeyboard(infoBlock[1]));
							} catch (err) {
								await sendMessage(url, env.DESTINATION, `An error occurred while the user delete: ${err}.`, pc_dest, silent_dest, messageActionsKeyboard(infoBlock[1]));
							}
						}
						else {
							await sendMessage(url, env.DESTINATION, "Invalid User ID.", pc_dest, silent_dest);
						}
					}
					else if (command === "/broadcast") {
						let firstSpaceIndex = text.indexOf(' ');
						if (firstSpaceIndex !== -1) {
							let msg = text.slice(firstSpaceIndex + 1);
							try {
								const { results } = await env.db.prepare("SELECT id FROM users").all();
								if (results.length > 0) {
									ctx.waitUntil(
										sendBroadcastMessage(url, env.DESTINATION, msg, results.map(row => row.id))
									);
									await sendMessage(url, env.DESTINATION, "Message broadcasted.", pc_dest, silent_dest);
								}
								else {
									await sendMessage(url, env.DESTINATION, "There aren't users in your DB.", pc_dest, silent_dest);
								}
							} catch (err) {
								await sendMessage(url, env.DESTINATION, `An error occurred while getting the users: ${err}.`, pc_dest, silent_dest);
							}
						}
						else {
							await sendMessage(url, env.DESTINATION, "You must provide a message to be broadcasted.", pc_dest, silent_dest);
						}
					}
					else if (command === "/pcuser") {
						pc_user = !pc_user;
						await updateCurrentState(url, env.db, env.DESTINATION, pc_dest, silent_dest);
						let msg = pc_user ? `User content protection is enabled.` : `User content protection is disabled.`;
						await sendMessage(url, env.DESTINATION, msg, pc_dest, silent_dest);
					}
					else if (command === "/pcdest") {
						pc_dest = !pc_dest;
						await updateCurrentState(url, env.db, env.DESTINATION, pc_dest, silent_dest);
						let msg = pc_dest ? `Destionation content protection is enabled.` : `Destination content protection is disabled.`;
						await sendMessage(url, env.DESTINATION, msg, pc_dest, silent_dest);
					}
					else if (command === "/silentuser") {
						silent_user = !silent_user;
						await updateCurrentState(url, env.db, env.DESTINATION, pc_dest, silent_dest);
						let msg = silent_user ? `User sound notifications are disabled.` : `User sound notifications are enabled.`;
						await sendMessage(url, env.DESTINATION, msg, pc_dest, silent_dest);
					}
					else if (command === "/silentdest") {
						silent_dest = !silent_dest;
						await updateCurrentState(url, env.db, env.DESTINATION, pc_dest, silent_dest);
						let msg = silent_dest ? `Destination sound notifications are disabled.` : `Destination sound notifications are enabled.`;
						await sendMessage(url, env.DESTINATION, msg, pc_dest, silent_dest);
					}
					else if (command === "/state") {
						let message = `Current state configuration\n\n` +
							`Service suspended: ${suspended}\n` +
							`Custom suspend phrase: ${custom_susp}\n` +
							`Pinned user: ${pinned_usr}\n` +
							`Protect content (user side): ${pc_user}\n` +
							`Protect content (dest side): ${pc_dest}\n` +
							`User sound notifications enabled: ${silent_user}\n` +
							`Dest sound notifications enabled: ${silent_dest}`;
						await sendMessage(url, env.DESTINATION, message, pc_dest, silent_dest, messageActionsKeyboard(pinned_usr));
					}
					else if (command === "/unpinallmsg") {
						let infoBlock = text.split(" ");
						let whereChat = infoBlock[1];
						if (whereChat && Number(whereChat) > 0) {
							await unpinAllChatMessages(url, whereChat);
							await sendMessage(url, env.DESTINATION, `All pinned messages by you have been removed for the specified chat ${whereChat}, if there were any.`, pc_dest, silent_dest, messageActionsKeyboard(whereChat));
						}
						else {
							await sendMessage(url, env.DESTINATION, "To unpin all messages for a user you must provide the userId.", pc_dest, silent_dest);
						}
					}
					else if (command === "/stats") {
						try {
							const { results } = await env.db.prepare(`
								SELECT
									COUNT(*) AS total_users,
									SUM(CASE WHEN isblocked = 'true' THEN 1 ELSE 0 END) AS blocked,
									SUM(CASE WHEN is_bot = 'true' THEN 1 ELSE 0 END) AS bots
								FROM users
							`).all();
							const stats = results[0];
							await sendMessage(url, env.DESTINATION,
								`Stats\n\nTotal users: ${stats.total_users}\nBlocked: ${stats.blocked}\nBots: ${stats.bots}`,
								pc_dest, silent_dest
							);
						} catch (err) {
							await sendMessage(url, env.DESTINATION, `An error occurred while getting stats: ${err}.`, pc_dest, silent_dest);
						}
					}
					else if (command === "/search") {
						let infoBlock = text.split(" ");
						let username = infoBlock[1];
						if (username) {
							try {
								const { results } = await env.db.prepare("SELECT * FROM users WHERE LOWER(username) like LOWER(?)")
									.bind(`%${username}%`).all();
								await sendFormatMessage(url, env.DESTINATION, results, pc_dest, silent_dest);
							} catch (err) {
								await sendMessage(url, env.DESTINATION, `An error occurred while searching the username ${username}: ${err}.`, pc_dest, silent_dest);
							}
						} 
						else {
							await sendMessage(url, env.DESTINATION, "To search a user you must provide an username.", pc_dest, silent_dest);
						}
					}
					else if (payload.message.entities && payload.message.entities.length > 0 && payload.message.entities[0].type === "bot_command") { 
						await sendMessage(url, env.DESTINATION, `Hey chief! Invalid command, check the User guide at ${user_guide}.`, pc_dest, silent_dest);
					}
					else if (pinned_usr) {
						if (text) {
							const sentMessage = await sendMessage(url, pinned_usr, text, pc_user);
							await sendMessage(url, env.DESTINATION, `Reply sent to ${pinned_usr}.`, pc_dest, silent_dest, messageActionsKeyboard(pinned_usr, pinned_usr, sentMessage.message_id, true, true));
						}
						else {
							await sendMedia(url, payload.message, env.DESTINATION, pinned_usr, pc_user, pc_dest, silent_user, silent_dest);
						}
					}
					else {
						await sendMessage(url, env.DESTINATION, `Hey chief! Invalid command, check the User guide at ${user_guide}.`, pc_dest, silent_dest);
					}
				}
				else {
					const { results } = await env.db.prepare("SELECT isblocked FROM users WHERE id = ?").bind(chatId).all();
					let isBlocked = "false";
					if (results && results.length > 0) {
						isBlocked = results[0].isblocked;
					}
					if (isBlocked === "false" && suspended) {
						await sendMessage(url, chatId, `${susp_info} ${custom_susp}`, pc_user, silent_user);
					}
					else if (isBlocked === "false") {
						const first_name = payload.message.from.first_name;
						const last_name = payload.message.from.last_name;
						const username = payload.message.from.username;
						const user = `${first_name} ${last_name}`.trim();
						const info = `${chatId}  ${user}${username ? ` @${username}` : ""}`;
						const lang = payload.message.from.language_code;
						const is_bot = payload.message.from.is_bot.toString();
						let extraInfo = `language_code:${lang} is_bot:${is_bot} prev_msg_id:${messageId}`;
						if (text === "/start") {
							try {
								const { results } = await env.db.prepare("SELECT * FROM users WHERE id = ?").bind(chatId).all();
								if (results.length === 0) {
									await env.db.prepare("INSERT INTO users (id, name, surname, username, start_date, isblocked, language_code, is_bot) VALUES (?,?,?,?,?,?,?,?)")
										.bind(chatId, first_name, last_name || "", username || "", (new Date()).toISOString(), "false", lang, is_bot).run();
									await sendMessage(url, chatId, `Hello, ${user}!`, pc_user, silent_user);
								}
								else {
									await sendMessage(url, chatId, `Welcome back, ${user}!`, pc_user, silent_user);
								}
								await sendMessage(url, env.DESTINATION, `${info} ${extraInfo} started the bot.`, pc_dest, silent_dest, messageActionsKeyboard(chatId));
							} catch (err) {
								await sendMessage(url, env.DESTINATION, `An error occurred while saving the new user: ${err}.`, pc_dest, silent_dest, messageActionsKeyboard(chatId));
							}
						}
						else if (text === "/help") {
							await sendMessage(url, chatId, `This bot forward all messages you send to ${nick}. Through this bot, ${nick} can reply you.`, pc_user, silent_user);
							await sendMessage(url, env.DESTINATION, `${info} ${extraInfo} typed /help.`, pc_dest, silent_dest, messageActionsKeyboard(chatId, null, null, false, false, true));
						}
						else if (text === "/support") {
							await sendMessage(url, chatId, supportMessage, pc_user, silent_user);
							await sendMessage(url, env.DESTINATION, `${info} ${extraInfo} typed /support.`, pc_dest, silent_dest, messageActionsKeyboard(chatId, null, null, false, false, true));
						}
						else {
							await sendMessage(url, chatId, `Message sent to ${nick}.`, pc_user, silent_user);
							await forwardMessage(url, env.DESTINATION, chatId, messageId, pc_dest, silent_dest);
							await sendMessage(url, env.DESTINATION, `${info} ${extraInfo}.`, pc_dest, silent_dest, messageActionsKeyboard(chatId, null, null, false, false, true));
						}
					}
				}
			}
		}
		return new Response("OK", { status: 200 });
	}
};