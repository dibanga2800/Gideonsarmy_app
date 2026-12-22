import { CHRISTMAS_ART_PNG_BASE64 } from '@/lib/notifications/christmas-art'
import {
	escapeEmailHtml,
	fellowshipFromName,
	type EmailMessage,
} from '@/lib/notifications/email-templates'

const ART_CID = 'christmas-tree@gideonsarmy'
const PARISH_LINE = 'RCCG Living Water Parish, Stoke-on-Trent'
const SERIF = "Georgia,'Times New Roman',serif"
const SANS = 'Arial,Helvetica,sans-serif'

const VERSE =
	'For unto us a child is born, unto us a son is given: and the government shall be upon his shoulder: and his name shall be called Wonderful, Counsellor, The mighty God, The everlasting Father, The Prince of Peace.'
const VERSE_REFERENCE = 'Isaiah 9:6'

const MESSAGE = [
	'As we celebrate the birth of our Lord Jesus Christ, we thank God for you: for your prayers, your faithfulness and your brotherhood through this year.',
	'When the Lord called Gideon, Gideon built an altar and named it Jehovah-Shalom, the Lord is Peace. This Christmas, may that same peace rest on you, your wife, your children and your whole household.',
	'May your home be filled with joy, your table with plenty and your heart with fresh hope. As you step into the new year, may the Lord go before you, strengthen your hands and make you a mighty man of valour in your family, your work and His house.',
]

const CLOSING = 'With love and prayers from all of us,'

const paragraph = (text: string) =>
	`<p style="margin:0 0 16px;font-family:${SANS};font-size:16px;line-height:1.7;color:#1f2a44;">${escapeEmailHtml(text)}</p>`

const buildHtml = (greeting: string, subject: string) => `<!DOCTYPE html>
<html lang="en">
<head>
  <meta charset="utf-8" />
  <meta name="viewport" content="width=device-width, initial-scale=1" />
  <meta name="x-apple-disable-message-reformatting" />
  <title>${escapeEmailHtml(subject)}</title>
</head>
<body style="margin:0;padding:0;background-color:#0b1630;">
  <div style="display:none;max-height:0;overflow:hidden;opacity:0;color:transparent;">Wishing you and your family a joyful, peaceful Christmas.</div>
  <table role="presentation" width="100%" cellpadding="0" cellspacing="0" border="0" bgcolor="#0b1630">
    <tr>
      <td align="center" style="padding:20px 10px;">
        <table role="presentation" width="100%" cellpadding="0" cellspacing="0" border="0" style="max-width:600px;background-color:#fffdf8;border-radius:16px;overflow:hidden;">
          <tr>
            <td height="10" bgcolor="#b3122b" style="font-size:0;line-height:0;">&nbsp;</td>
          </tr>
          <tr>
            <td align="center" bgcolor="#081126" style="padding:26px 20px 6px;">
              <p style="margin:0;font-family:${SANS};font-size:12px;letter-spacing:3px;text-transform:uppercase;color:#e2c98c;">${escapeEmailHtml(fellowshipFromName)}</p>
              <h1 style="margin:10px 0 0;font-family:${SERIF};font-size:40px;line-height:1.15;font-weight:700;color:#ffffff;">Merry Christmas</h1>
              <p style="margin:6px 0 10px;font-family:${SERIF};font-style:italic;font-size:17px;color:#ffd766;">&#10022;&nbsp; and a blessed New Year &nbsp;&#10022;</p>
            </td>
          </tr>
          <tr>
            <td bgcolor="#081126" style="font-size:0;line-height:0;">
              <img src="cid:${ART_CID}" width="600" alt="A decorated Christmas tree with a shining star and gifts in the snow" style="display:block;width:100%;max-width:600px;height:auto;border:0;" />
            </td>
          </tr>
          <tr>
            <td style="padding:30px 28px 6px;">
              <p style="margin:0 0 18px;font-family:${SERIF};font-size:21px;color:#0b1630;">${escapeEmailHtml(greeting)}</p>
              ${MESSAGE.map(paragraph).join('')}
            </td>
          </tr>
          <tr>
            <td style="padding:4px 28px 20px;">
              <table role="presentation" width="100%" cellpadding="0" cellspacing="0" border="0" style="background-color:#0f4c33;border-radius:12px;">
                <tr>
                  <td align="center" style="padding:22px 22px;">
                    <p style="margin:0;font-family:${SERIF};font-style:italic;font-size:17px;line-height:1.6;color:#fffdf8;">&ldquo;${escapeEmailHtml(VERSE)}&rdquo;</p>
                    <p style="margin:10px 0 0;font-family:${SANS};font-size:13px;font-weight:bold;color:#ffd766;">${VERSE_REFERENCE}</p>
                  </td>
                </tr>
              </table>
            </td>
          </tr>
          <tr>
            <td align="center" style="padding:4px 28px 28px;">
              <p style="margin:0 0 6px;font-family:${SANS};font-size:15px;color:#1f2a44;">${escapeEmailHtml(CLOSING)}</p>
              <p style="margin:0;font-family:${SERIF};font-size:20px;font-weight:700;color:#b3122b;">${escapeEmailHtml(fellowshipFromName)}</p>
              <p style="margin:6px 0 0;font-family:${SANS};font-size:13px;color:#4a5568;">${escapeEmailHtml(PARISH_LINE)}</p>
              <p style="margin:18px 0 0;font-size:22px;line-height:1;">&#127876;&nbsp;&#11088;&nbsp;&#127873;</p>
            </td>
          </tr>
          <tr>
            <td height="10" bgcolor="#0f4c33" style="font-size:0;line-height:0;">&nbsp;</td>
          </tr>
        </table>
      </td>
    </tr>
  </table>
</body>
</html>`

export const christmasGreetingEmail = (firstName: string, to = ''): EmailMessage => {
	const greeting = `Dear ${firstName},`
	const subject = `\u{1F384} Merry Christmas from Gideon's Army, ${firstName}`

	return {
		to,
		subject,
		text: [
			'Merry Christmas and a blessed New Year',
			greeting,
			...MESSAGE,
			`"${VERSE}" (${VERSE_REFERENCE})`,
			CLOSING,
			`${fellowshipFromName}\n${PARISH_LINE}`,
		].join('\n\n'),
		html: buildHtml(greeting, subject),
		inlineImages: [
			{
				cid: ART_CID,
				filename: 'christmas-tree.png',
				contentType: 'image/png',
				base64: CHRISTMAS_ART_PNG_BASE64,
			},
		],
	}
}
