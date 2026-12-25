/* [@simplewebauthn/browser@14.2.0] */
!function(e,t){"object"==typeof exports&&"undefined"!=typeof module?t(exports):"function"==typeof define&&define.amd?define(["exports"],t):t((e="undefined"!=typeof globalThis?globalThis:e||self).SimpleWebAuthnBrowser={})}(this,(function(e){"use strict";function t(e){const t=new Uint8Array(e);let n="";for(const e of t)n+=String.fromCharCode(e);return btoa(n).replace(/\+/g,"-").replace(/\//g,"_").replace(/=/g,"")}function n(e){const t=e.replace(/-/g,"+").replace(/_/g,"/"),n=(4-t.length%4)%4,r=t.padEnd(t.length+n,"="),i=atob(r),o=new ArrayBuffer(i.length),a=new Uint8Array(o);for(let e=0;e<i.length;e++)a[e]=i.charCodeAt(e);return o}function r(){return i.stubThis(void 0!==globalThis?.PublicKeyCredential&&"function"==typeof globalThis.PublicKeyCredential)}const i={stubThis:e=>e};function o(e){const{id:t}=e;return{...e,id:n(t),transports:e.transports,type:e.type}}function a(e){return"localhost"===e||/^((xn--[a-z0-9-]+|[a-z0-9]+(-[a-z0-9]+)*)\.)+([a-z]{2,}|xn--[a-z0-9-]+)$/i.test(e)}class s extends Error{constructor({message:e,code:t,cause:n,name:r}){super(e,{cause:n}),Object.defineProperty(this,"code",{enumerable:!0,configurable:!0,writable:!0,value:void 0}),this.name=r??n.name,this.code=t}}const l=new class{constructor(){Object.defineProperty(this,"controller",{enumerable:!0,configurable:!0,writable:!0,value:void 0})}createNewAbortSignal(){if(this.controller){const e=new Error("Cancelling existing WebAuthn API call for new one");e.name="AbortError",this.controller.abort(e)}const e=new AbortController;return this.controller=e,e.signal}cancelCeremony(){if(this.controller){const e=new Error("Manually cancelling existing WebAuthn API call");e.name="AbortError",this.controller.abort(e),this.controller=void 0}}},c=["cross-platform","platform"];function u(e){if(e&&!(c.indexOf(e)<0))return e}function d(e,t){console.warn(`The browser extension that intercepted this WebAuthn API call incorrectly implemented ${e}. You should report this error to them.\n`,t)}function p(){if(!r())return h.stubThis(new Promise((e=>e(!1))));const e=globalThis.PublicKeyCredential;return void 0===e?.isConditionalMediationAvailable?h.stubThis(new Promise((e=>e(!1)))):h.stubThis(e.isConditionalMediationAvailable())}const h={stubThis:e=>e};function f({error:e,options:t}){if("SecurityError"===e.name){return a(globalThis.location.hostname)?new s({message:`The browser does not support Related Origins to enable signals for RP ID "${t.rpID}" on domain "${globalThis.location.hostname}"`,code:"ERROR_INVALID_RP_ID",cause:e}):new s({message:`"${globalThis.location.hostname}" is an invalid domain`,code:"ERROR_INVALID_DOMAIN",cause:e})}if("unknownCredential"===t.signalName){if("TypeError"===e.name)return new s({message:"credentialID is an invalid base64url string",code:"ERROR_SIGNAL_INVALID_ARGUMENT",cause:e})}else if("allAcceptedCredentials"===t.signalName){if("TypeError"===e.name)return new s({message:"userID, or an entry in allAcceptedCredentialIDs, is an invalid base64url string",code:"ERROR_SIGNAL_INVALID_ARGUMENT",cause:e})}else if("currentUserDetails"===t.signalName&&"TypeError"===e.name)return new s({message:"userID is an invalid base64url string",code:"ERROR_SIGNAL_INVALID_ARGUMENT",cause:e});return new s({message:e.message,code:"ERROR_PASSTHROUGH_SEE_CAUSE_PROPERTY",cause:e})}async function g(){if("function"==typeof PublicKeyCredential.getClientCapabilities){const e=await PublicKeyCredential.getClientCapabilities();let t=w(e.userVerifyingPlatformAuthenticator);if("unknown"===t&&"function"==typeof PublicKeyCredential.isUserVerifyingPlatformAuthenticatorAvailable){t=await PublicKeyCredential.isUserVerifyingPlatformAuthenticatorAvailable()?"supported":"unsupported"}let n=w(e.conditionalGet);if("unknown"===n&&"function"==typeof PublicKeyCredential.isConditionalMediationAvailable){n=await PublicKeyCredential.isConditionalMediationAvailable()?"supported":"unsupported"}return b.stubThis({conditionalCreate:w(e.conditionalCreate),conditionalGet:n,hybridTransport:w(e.hybridTransport),passkeyPlatformAuthenticator:w(e.passkeyPlatformAuthenticator),userVerifyingPlatformAuthenticator:t,relatedOrigins:w(e.relatedOrigins),signalAllAcceptedCredentials:w(e.signalAllAcceptedCredentials),signalCurrentUserDetails:w(e.signalCurrentUserDetails),signalUnknownCredential:w(e.signalUnknownCredential)})}return b.stubThis({conditionalCreate:"unknown",conditionalGet:"unknown",hybridTransport:"unknown",passkeyPlatformAuthenticator:"unknown",userVerifyingPlatformAuthenticator:"unknown",relatedOrigins:"unknown",signalAllAcceptedCredentials:"unknown",signalCurrentUserDetails:"unknown",signalUnknownCredential:"unknown"})}function w(e){if(!0===e)return"supported";if(!1===e)return"unsupported";if(void 0===e)return"unknown";throw new Error("Unexpected capability value:",e)}const b={stubThis:e=>e};e.WebAuthnAbortService=l,e.WebAuthnError=s,e._browserSupportsWebAuthnAutofillInternals=h,e._browserSupportsWebAuthnInternals=i,e._getBrowserCapabilitiesInternals=b,e.base64URLStringToBuffer=n,e.browserSupportsPasskeys=async function(){if(!r())return new Promise((e=>e(!1)));const e=await g(),{passkeyPlatformAuthenticator:t,userVerifyingPlatformAuthenticator:n,hybridTransport:i}=e;return"supported"===t||"supported"===i||"supported"===n},e.browserSupportsWebAuthn=r,e.browserSupportsWebAuthnAutofill=p,e.bufferToBase64URLString=t,e.getBrowserCapabilities=g,e.platformAuthenticatorIsAvailable=function(){return r()?PublicKeyCredential.isUserVerifyingPlatformAuthenticatorAvailable():new Promise((e=>e(!1)))},e.sendSignal=async function(e){const{signalName:t}=e;if("unknownCredential"===t)return async function(e){const t=globalThis.PublicKeyCredential;if("function"!=typeof t.signalUnknownCredential)throw new Error("This browser does not support PublicKeyCredential.signalUnknownCredential()");try{await t.signalUnknownCredential({rpId:e.rpID,credentialId:e.credentialID})}catch(t){throw f({error:t,options:e})}return}(e);if("allAcceptedCredentials"===t)return async function(e){const t=globalThis.PublicKeyCredential;if("function"!=typeof t.signalAllAcceptedCredentials)throw new Error("This browser does not support PublicKeyCredential.signalAllAcceptedCredentials()");try{await t.signalAllAcceptedCredentials({rpId:e.rpID,userId:e.userID,allAcceptedCredentialIds:e.allAcceptedCredentialIDs})}catch(t){throw f({error:t,options:e})}return}(e);if("currentUserDetails"===t)return async function(e){const t=globalThis.PublicKeyCredential;if("function"!=typeof t.signalCurrentUserDetails)throw new Error("This browser does not support PublicKeyCredential.signalCurrentUserDetails()");try{await t.signalCurrentUserDetails({rpId:e.rpID,userId:e.userID,name:e.userName,displayName:e.userDisplayName??""})}catch(t){throw f({error:t,options:e})}return}(e);throw new Error(`Received unrecognized signalName "${e.signalName}"`)},e.startAuthentication=async function(e){!e.optionsJSON&&e.challenge&&(console.warn("startAuthentication() was not called correctly. It will try to continue with the provided options, but this call should be refactored to use the expected call structure instead. See https://simplewebauthn.dev/docs/packages/browser#typeerror-cannot-read-properties-of-undefined-reading-challenge for more information."),e={optionsJSON:e});const{optionsJSON:i,useBrowserAutofill:c=!1,verifyBrowserAutofillInput:d=!0,overrideGetOptions:h}=e;if(!r())throw new Error("WebAuthn is not supported in this browser");let f;0!==i.allowCredentials?.length&&(f=i.allowCredentials?.map(o));const g={...i,challenge:n(i.challenge),allowCredentials:f};let w,b={};if(c){if(!await p())throw Error("Browser does not support WebAuthn autofill");if(document.querySelectorAll("input[autocomplete$='webauthn']").length<1&&d)throw Error('No <input> with "webauthn" as the only or last value in its `autocomplete` attribute was detected');b.mediation="conditional",g.allowCredentials=[]}b.publicKey=g,b.signal=l.createNewAbortSignal(),h&&(b=h(b));try{w=await navigator.credentials.get(b)}catch(e){throw function({error:e,options:t}){const{publicKey:n}=t;if(!n)throw Error("options was missing required publicKey property");if("AbortError"===e.name){if(t.signal instanceof AbortSignal)return new s({message:"Authentication ceremony was sent an abort signal",code:"ERROR_CEREMONY_ABORTED",cause:e})}else{if("NotAllowedError"===e.name)return new s({message:e.message,code:"ERROR_PASSTHROUGH_SEE_CAUSE_PROPERTY",cause:e});if("SecurityError"===e.name){const t=globalThis.location.hostname;if(!a(t))return new s({message:`${globalThis.location.hostname} is an invalid domain`,code:"ERROR_INVALID_DOMAIN",cause:e});if(n.rpId!==t)return new s({message:`The RP ID "${n.rpId}" is invalid for this domain`,code:"ERROR_INVALID_RP_ID",cause:e})}else if("UnknownError"===e.name)return new s({message:"The authenticator was unable to process the specified options, or could not create a new assertion signature",code:"ERROR_AUTHENTICATOR_GENERAL_ERROR",cause:e})}return e}({error:e,options:b})}if(!w)throw new Error("Authentication was not completed");const{id:A,rawId:R,response:m,type:y}=w;let E;return m.userHandle&&(E=t(m.userHandle)),{id:A,rawId:t(R),response:{authenticatorData:t(m.authenticatorData),clientDataJSON:t(m.clientDataJSON),signature:t(m.signature),userHandle:E},type:y,clientExtensionResults:w.getClientExtensionResults(),authenticatorAttachment:u(w.authenticatorAttachment)}},e.startRegistration=async function(e){!e.optionsJSON&&e.challenge&&(console.warn("startRegistration() was not called correctly. It will try to continue with the provided options, but this call should be refactored to use the expected call structure instead. See https://simplewebauthn.dev/docs/packages/browser#typeerror-cannot-read-properties-of-undefined-reading-challenge for more information."),e={optionsJSON:e});const{optionsJSON:i,useAutoRegister:c=!1,overrideCreateOptions:p}=e;if(!r())throw new Error("WebAuthn is not supported in this browser");const h={...i,challenge:n(i.challenge),user:{...i.user,id:n(i.user.id)},excludeCredentials:i.excludeCredentials?.map(o)};let f,g={};c&&(g.mediation="conditional"),g.publicKey=h,g.signal=l.createNewAbortSignal(),p&&(g=p(g));try{f=await navigator.credentials.create(g)}catch(e){throw function({error:e,options:t}){const{publicKey:n}=t;if(!n)throw Error("options was missing required publicKey property");if("AbortError"===e.name){if(t.signal instanceof AbortSignal)return new s({message:"Registration ceremony was sent an abort signal",code:"ERROR_CEREMONY_ABORTED",cause:e})}else if("ConstraintError"===e.name){if(!0===n.authenticatorSelection?.requireResidentKey)return new s({message:"Discoverable credentials were required but no available authenticator supported it",code:"ERROR_AUTHENTICATOR_MISSING_DISCOVERABLE_CREDENTIAL_SUPPORT",cause:e});if("conditional"===t.mediation&&"required"===n.authenticatorSelection?.userVerification)return new s({message:"User verification was required during automatic registration but it could not be performed",code:"ERROR_AUTO_REGISTER_USER_VERIFICATION_FAILURE",cause:e});if("required"===n.authenticatorSelection?.userVerification)return new s({message:"User verification was required but no available authenticator supported it",code:"ERROR_AUTHENTICATOR_MISSING_USER_VERIFICATION_SUPPORT",cause:e})}else{if("InvalidStateError"===e.name)return new s({message:"The authenticator was previously registered",code:"ERROR_AUTHENTICATOR_PREVIOUSLY_REGISTERED",cause:e});if("NotAllowedError"===e.name)return new s({message:e.message,code:"ERROR_PASSTHROUGH_SEE_CAUSE_PROPERTY",cause:e});if("NotSupportedError"===e.name)return 0===n.pubKeyCredParams.filter((e=>"public-key"===e.type)).length?new s({message:'No entry in pubKeyCredParams was of type "public-key"',code:"ERROR_MALFORMED_PUBKEYCREDPARAMS",cause:e}):new s({message:"No available authenticator supported any of the specified pubKeyCredParams algorithms",code:"ERROR_AUTHENTICATOR_NO_SUPPORTED_PUBKEYCREDPARAMS_ALG",cause:e});if("SecurityError"===e.name){const t=globalThis.location.hostname;if(!a(t))return new s({message:`${globalThis.location.hostname} is an invalid domain`,code:"ERROR_INVALID_DOMAIN",cause:e});if(n.rp.id!==t)return new s({message:`The RP ID "${n.rp.id}" is invalid for this domain`,code:"ERROR_INVALID_RP_ID",cause:e})}else if("TypeError"===e.name){if(n.user.id.byteLength<1||n.user.id.byteLength>64)return new s({message:"User ID was not between 1 and 64 characters",code:"ERROR_INVALID_USER_ID_LENGTH",cause:e})}else if("UnknownError"===e.name)return new s({message:"The authenticator was unable to process the specified options, or could not create a new credential",code:"ERROR_AUTHENTICATOR_GENERAL_ERROR",cause:e})}return e}({error:e,options:g})}if(!f)throw new Error("Registration was not completed");const{id:w,rawId:b,response:A,type:R}=f;let m,y,E,I;if("function"==typeof A.getTransports&&(m=A.getTransports()),"function"==typeof A.getPublicKeyAlgorithm)try{y=A.getPublicKeyAlgorithm()}catch(e){d("getPublicKeyAlgorithm()",e)}if("function"==typeof A.getPublicKey)try{const e=A.getPublicKey();null!==e&&(E=t(e))}catch(e){d("getPublicKey()",e)}if("function"==typeof A.getAuthenticatorData)try{I=t(A.getAuthenticatorData())}catch(e){d("getAuthenticatorData()",e)}return{id:w,rawId:t(b),response:{attestationObject:t(A.attestationObject),clientDataJSON:t(A.clientDataJSON),transports:m,publicKeyAlgorithm:y,publicKey:E,authenticatorData:I},type:R,clientExtensionResults:f.getClientExtensionResults(),authenticatorAttachment:u(f.authenticatorAttachment)}}}));

;
// Lucide icons, see LUCIDE-LICENSE
const glyphs={"next":"<path d=\"m9 18 6-6-6-6\"/>","prev":"<path d=\"m15 18-6-6 6-6\"/>","time":"<circle cx=\"12\" cy=\"12\" r=\"10\"/><path d=\"M12 6v6l4 2\"/>","book":"<path d=\"M12 5v16\"/><path d=\"M20.001 19A2 2 0 0 0 22 17V5a2 2 0 0 0-1.999-2L16 3.002A5 5 0 0 0 12 5a5 5 0 0 0-4-2H4a2 2 0 0 0-2 2v12a2 2 0 0 0 1.999 2H8a5 5 0 0 1 4 2 5 5 0 0 1 4-2z\"/>","people":"<path d=\"M16 21v-2a4 4 0 0 0-4-4H6a4 4 0 0 0-4 4v2\"/><path d=\"M16 3.128a4 4 0 0 1 0 7.744\"/><path d=\"M22 21v-2a4 4 0 0 0-3-3.87\"/><circle cx=\"9\" cy=\"7\" r=\"4\"/>","week":"<rect width=\"18\" height=\"18\" x=\"3\" y=\"3\" rx=\"2\"/><path d=\"M9 3v18\"/><path d=\"M15 3v18\"/>","gear":"<path d=\"M9.671 4.136a2.34 2.34 0 0 1 4.659 0 2.34 2.34 0 0 0 3.319 1.915 2.34 2.34 0 0 1 2.33 4.033 2.34 2.34 0 0 0 0 3.831 2.34 2.34 0 0 1-2.33 4.033 2.34 2.34 0 0 0-3.319 1.915 2.34 2.34 0 0 1-4.659 0 2.34 2.34 0 0 0-3.32-1.915 2.34 2.34 0 0 1-2.33-4.033 2.34 2.34 0 0 0 0-3.831A2.34 2.34 0 0 1 6.35 6.051a2.34 2.34 0 0 0 3.319-1.915\"/><circle cx=\"12\" cy=\"12\" r=\"3\"/>","add":"<path d=\"M5 12h14\"/><path d=\"M12 5v14\"/>","stock":"<path d=\"M11 21.73a2 2 0 0 0 2 0l7-4A2 2 0 0 0 21 16V8a2 2 0 0 0-1-1.73l-7-4a2 2 0 0 0-2 0l-7 4A2 2 0 0 0 3 8v8a2 2 0 0 0 1 1.73z\"/><path d=\"M12 22V12\"/><polyline points=\"3.29 7 12 12 20.71 7\"/><path d=\"m7.5 4.27 9 5.15\"/>","today":"<line x1=\"2\" x2=\"5\" y1=\"12\" y2=\"12\"/><line x1=\"19\" x2=\"22\" y1=\"12\" y2=\"12\"/><line x1=\"12\" x2=\"12\" y1=\"2\" y2=\"5\"/><line x1=\"12\" x2=\"12\" y1=\"19\" y2=\"22\"/><circle cx=\"12\" cy=\"12\" r=\"7\"/><circle cx=\"12\" cy=\"12\" r=\"3\"/>","sun":"<circle cx=\"12\" cy=\"12\" r=\"4\"/><path d=\"M12 2v2\"/><path d=\"M12 20v2\"/><path d=\"m4.93 4.93 1.41 1.41\"/><path d=\"m17.66 17.66 1.41 1.41\"/><path d=\"M2 12h2\"/><path d=\"M20 12h2\"/><path d=\"m6.34 17.66-1.41 1.41\"/><path d=\"m19.07 4.93-1.41 1.41\"/>","cook":"<path d=\"M2 12h20\"/><path d=\"M20 12v8a2 2 0 0 1-2 2H6a2 2 0 0 1-2-2v-8\"/><path d=\"m4 8 16-4\"/><path d=\"m8.86 6.78-.45-1.81a2 2 0 0 1 1.45-2.43l1.94-.48a2 2 0 0 1 2.43 1.46l.45 1.8\"/>","history":"<path d=\"M3 12a9 9 0 1 0 9-9 9.75 9.75 0 0 0-6.74 2.74L3 8\"/><path d=\"M3 3v5h5\"/><path d=\"M12 7v5l4 2\"/>","sparkle":"<path d=\"M11.017 2.814a1 1 0 0 1 1.966 0l1.051 5.558a2 2 0 0 0 1.594 1.594l5.558 1.051a1 1 0 0 1 0 1.966l-5.558 1.051a2 2 0 0 0-1.594 1.594l-1.051 5.558a1 1 0 0 1-1.966 0l-1.051-5.558a2 2 0 0 0-1.594-1.594l-5.558-1.051a1 1 0 0 1 0-1.966l5.558-1.051a2 2 0 0 0 1.594-1.594z\"/><path d=\"M20 2v4\"/><path d=\"M22 4h-4\"/><circle cx=\"4\" cy=\"20\" r=\"2\"/>","calendar":"<path d=\"M8 2v3\"/><path d=\"M16 2v3\"/><rect x=\"3\" y=\"3\" width=\"18\" height=\"18\" rx=\"2\"/><path d=\"M3 9h18\"/><path d=\"M8 13h.01\"/><path d=\"M12 13h.01\"/><path d=\"M16 13h.01\"/><path d=\"M8 17h.01\"/><path d=\"M12 17h.01\"/><path d=\"M16 17h.01\"/>","swap":"<path d=\"M8 3 4 7l4 4\"/><path d=\"M4 7h16\"/><path d=\"m16 21 4-4-4-4\"/><path d=\"M20 17H4\"/>","bag":"<path d=\"M16 10a4 4 0 0 1-8 0\"/><path d=\"M3.103 6.034h17.794\"/><path d=\"M3.4 5.467a2 2 0 0 0-.4 1.2V20a2 2 0 0 0 2 2h14a2 2 0 0 0 2-2V6.667a2 2 0 0 0-.4-1.2l-2-2.667A2 2 0 0 0 17 2H7a2 2 0 0 0-1.6.8z\"/>","star":"<path d=\"M11.525 2.295a.53.53 0 0 1 .95 0l2.31 4.679a2.12 2.12 0 0 0 1.595 1.16l5.166.756a.53.53 0 0 1 .294.904l-3.736 3.638a2.12 2.12 0 0 0-.611 1.878l.882 5.14a.53.53 0 0 1-.771.56l-4.618-2.428a2.12 2.12 0 0 0-1.973 0L6.396 21.01a.53.53 0 0 1-.77-.56l.881-5.139a2.12 2.12 0 0 0-.611-1.879L2.16 9.795a.53.53 0 0 1 .294-.906l5.165-.755a2.12 2.12 0 0 0 1.597-1.16z\"/>","down":"<path d=\"m6 9 6 6 6-6\"/>","search":"<path d=\"m21 21-4.34-4.34\"/><circle cx=\"11\" cy=\"11\" r=\"8\"/>","close":"<path d=\"M18 6 6 18\"/><path d=\"m6 6 12 12\"/>","leaf":"<path d=\"M11 20a10 10 0 0 0 10-10 25.9 25.9 0 0 0-1.04-7.281 1 1 0 0 0-1.755-.325C15.833 5.5 13 5.5 9.8 6.1A7 7 0 0 0 11 20\"/><path d=\"M2 21a5 5 0 0 1 2.911-4.544C7.613 15.212 8.351 15.24 11 13\"/>","print":"<path d=\"M6 18H4a2 2 0 0 1-2-2v-5a2 2 0 0 1 2-2h16a2 2 0 0 1 2 2v5a2 2 0 0 1-2 2h-2\"/><path d=\"M6 9V3a1 1 0 0 1 1-1h10a1 1 0 0 1 1 1v6\"/><rect x=\"6\" y=\"14\" width=\"12\" height=\"8\" rx=\"1\"/>","export":"<path d=\"M16 18h6\"/><path d=\"M16 2v3\"/><path d=\"M19 15v6\"/><path d=\"M21 11.5V5a2 2 0 0 0-2-2H5a2 2 0 0 0-2 2v14a2 2 0 0 0 2 2h8.3\"/><path d=\"M3 9h18\"/><path d=\"M8 2v3\"/>","move":"<circle cx=\"9\" cy=\"12\" r=\"1\"/><circle cx=\"9\" cy=\"5\" r=\"1\"/><circle cx=\"9\" cy=\"19\" r=\"1\"/><circle cx=\"15\" cy=\"12\" r=\"1\"/><circle cx=\"15\" cy=\"5\" r=\"1\"/><circle cx=\"15\" cy=\"19\" r=\"1\"/>"};

;
// Device-only presentation settings and shared, date-specific meal slots.
const statusTitles = { out: "Auswärts", away: "Abwesend", left: "Resten" };
const off = (day) => pref("slots")[day + "-d"];
const lunch = (day) => pref("slots")[day + "-l"];
const titleFor = (item, list = recipes) =>
  statusTitles[item] || list[item]?.title || "";
const portionCount = () =>
  Math.max(
    0.5,
    (pref("portions").adults ?? 4) +
      (pref("portions").kids ?? 0) * (pref("portions").share ?? 0.5),
  );
const portionLabel = () => number(portionCount()) + " Portionen";
const scaled = (r) => ({
  ...r,
  items: r.items.map((x) => ({
    ...x,
    q: Math.round(x.q * portionCount() * 25) / 100,
  })),
});
const activeMin = (r) =>
  r.active ||
  Math.max(
    5,
    Math.round(
      r.min * (/Ofen|backen|köcheln/i.test(r.steps.join(" ")) ? 0.48 : 0.73),
    ),
  );
const mealTime = (r) =>
  '<p class="prep">' +
  icon("time") +
  " ca. " +
  activeMin(r) +
  " Min. aktiv · " +
  r.min +
  " Min. gesamt</p>";
const slotNote = (day) =>
  lunch(day) == null
    ? ""
    : '<span class="lunch-note">Mittag · ' + titleFor(lunch(day)) + "</span>";
const dateISO = (day) => new Date(day * DAY).toISOString().slice(0, 10);
let lunchTarget = null,
  movingFrom = null,
  selectedPrice = null;
function clearChecks(i, midday = false) {
  const checks = state[week]?.checks || {};
  for (const k in checks)
    if (+k[0] === i && /^\d-\d+-L:/.test(k) === midday) delete checks[k];
}
function slotSet(i, val, midday = false, commit = true) {
  const k = week + i + (midday ? "-l" : "-d");
  if (val == null) delete write("slots")[k];
  else write("slots")[k] = val;
  clearChecks(i, midday);
  if (commit) {
    focusDate = week + i;
    save("Mahlzeit");
    modal.close();
    render();
  }
}
function slotPanel(i) {
  const day = week + i,
    l = lunch(day);
  show(
    "<h2>" +
      calendarLabel(day) +
      "</h2><h3>Mittagessen</h3>" +
      (typeof l === "number"
        ? btn("lunchView:" + i, titleFor(l), "", "primary")
        : "") +
      btn("lunch:" + i, l == null ? "+ Mittagessen" : "Mittagessen ändern") +
      (l != null ? btn("removeLunch:" + i, "Mittagessen entfernen") : "") +
      "<h3>Abendessen</h3>" +
      btn("swap:" + i, icon("swap") + " Gericht wechseln") +
      (off(day)
        ? btn("restoreMeal:" + i, "Zurück zu " + recipes[plan[i]].title)
        : "") +
      '<div class="duo">' +
      btn("left:" + i, "Resten") +
      btn("out:" + i, "Auswärts") +
      "</div>" +
      btn("away:" + i, "Ganzer Tag abwesend") +
      btn("move:" + i, "Mit einem anderen Tag tauschen") +
      btn("exportDay:" + i, icon("calendar") + " In Kalender übernehmen"),
  );
}
function swapDays(a, b) {
  if (a === b || ![a, b].every((i) => Number.isInteger(i) && i >= 0 && i < 7))
    return;
  const ids = plan.slice();
  [ids[a], ids[b]] = [ids[b], ids[a]];
  for (const read of [off, lunch]) {
    const x = read(week + a),
      y = read(week + b);
    slotSet(a, y, read === lunch, false);
    slotSet(b, x, read === lunch, false);
  }
  state[week] = { plan: ids, checks: state[week]?.checks || {} };
  focusDate = week + b;
  save("Tage getauscht");
  modal.close();
  render();
}
function familyOptions() {
  const p = pref("portions");
  const num = (key, label, value, max = 12, step = 1) =>
    input(
      key,
      label,
      value,
      'type="number" step="' + step + '" min="0" max="' + max + '" required',
    );
  const start = localStorage.tischStart || "weekly";
  show(
    '<h2>Familie & Planung</h2><form id="plannerOptions"><label>Start auf diesem Gerät<select name="start">' +
      [
        ["daily", "Heute"],
        ["weekly", "Woche"],
        ["monthly", "Monat"],
      ]
        .map(
          ([key, title]) =>
            '<option value="' +
            key +
            '" ' +
            (start === key ? "selected" : "") +
            ">" +
            title +
            "</option>",
        )
        .join("") +
      "</select></label>" +
      '<h3>Portionen</h3><div class="duo">' +
      num("adults", "Erwachsene", p.adults ?? 4) +
      num("kids", "Kinder", p.kids ?? 0) +
      "</div>" +
      num("share", "Portion pro Kind", p.share ?? 0.5, 2, 0.25) +
      "<p>Nach Appetit einstellen. Bruchteile bei Stückangaben nach Bedarf runden.</p>" +
      num(
        "budget",
        "Wochenbudget in CHF · 0 = offen",
        pref("budget").max || 0,
        99999,
        0.01,
      ) +
      '<h3>Maximale Kochzeit</h3><p>Minuten pro Abend, 0 bedeutet freie Wahl.</p><div class="limit-grid">' +
      days
        .map((d, i) =>
          num("limit" + i, d, pref("limits")[i] ?? (i < 5 ? 30 : 0), 240),
        )
        .join("") +
      "</div>" +
      "<h3>Ferien</h3><p>Optional bis zu 90 Tage inklusive markieren. Der bisherige Plan bleibt hinterlegt.</p>" +
      input("from", "Von", "", "type=date") +
      input("until", "Bis", "", "type=date") +
      '<label><select name="holiday"><option value="away">Abwesend</option><option value="reset">Abwesenheit aufheben</option></select></label>' +
      submit("Speichern") +
      "</form>",
  );
  $("#plannerOptions").onsubmit = (e) => {
    e.preventDefault();
    const f = e.target,
      v = (k) => Number(val(f, k));
    if (v("adults") + v("kids") * v("share") < 0.5)
      return alert("Mindestens eine halbe Portion wählen.");
    const a = f.elements.from.valueAsNumber / DAY,
      b = f.elements.until.valueAsNumber / DAY;
    if ((isFinite(a) || isFinite(b)) && !(b >= a && b - a < 90))
      return alert("Bitte beide Daten und maximal 90 Tage wählen.");
    for (let d = a; d <= b; d++) {
      const k = d + "-d";
      if (val(f, "holiday") === "away") write("slots")[k] = "away";
      else if (off(d) === "away") delete write("slots")[k];
    }
    localStorage.tischStart = val(f, "start");
    for (const k of ["adults", "kids", "share"]) write("portions")[k] = v(k);
    write("budget").max = v("budget");
    days.forEach((_, i) => (write("limits")[i] = v("limit" + i)));
    save("Familieneinstellungen");
    modal.close();
    render();
  };
}
function tips(r) {
  const swaps = [
    ["Broccoli", "Blumenkohl"],
    ["Spinat", "Krautstiel"],
    ["Kürbis", "Süsskartoffeln"],
    ["Zucchetti", "Rüebli"],
    ["Rüebli", "Pastinaken"],
    ["Erbsen", "Broccoli"],
    ["Tomaten", "Peperoni"],
    ["Champignons", "Zucchetti"],
    ["Lauch", "Fenchel"],
    ["Randen", "Rüebli"],
  ];
  const hint = swaps.find(([a]) => r.items.some((x) => x.name.includes(a)));
  return (
    '<details class="kitchen"><summary>Familientipps & Alternativen</summary><p><b>Kleinkinder</b> Harte Zutaten weich garen, runde Stücke zerkleinern und Kerne fein mahlen. Fisch sorgfältig entgräten.</p><p><b>Vorschulkinder</b> Gemüse und Beilagen separat anbieten und gemeinsam anrichten.</p>' +
    (hint
      ? "<p>" +
        hint[0] +
        " lässt sich durch " +
        hint[1] +
        " ersetzen. Garzeit anpassen.</p>"
      : "") +
    "<p>CH markiert die Schweizer Saison inklusive Lagerware. Bilder sind Serviervorschläge.</p></details>"
  );
}
function kidPanel(id) {
  const count = pref("kids")[id] || 0;
  return (
    '<details class="kitchen kids"><summary>Kinderbewertung · ' +
    (count ? count + " von 5" : "offen") +
    '</summary><div class="star-picker">' +
    starValues
      .map((n) => btn("kid:" + n, starIcon(n <= count), n + " von 5 Sternen"))
      .join("") +
    "</div>" +
    btn("kid:0", "Zurücksetzen") +
    "</details>"
  );
}
function quantityForm() {
  const choices = new Map();
  for (const r of allRecipes())
    for (const x of r.items) choices.set(priceKey(x.name, x.unit), x);
  const list = [...choices.values()].sort((a, b) =>
    a.name.localeCompare(b.name, "de"),
  );
  show(
    '<h2>Vorratsmengen</h2><p>Vom Wochenbedarf abgezogen, zuerst am frühesten Tag. Nach Verbrauch aktualisieren. Dauerhafte Vorräte haben Vorrang.</p><form id="amountForm"><label>Zutat<select name="ingredient">' +
      list
        .map(
          (x, i) =>
            '<option value="' +
            i +
            '">' +
            x.name +
            " (" +
            x.unit +
            ")</option>",
        )
        .join("") +
      "</select></label>" +
      input(
        "qty",
        "Vorhandene Menge",
        1,
        "type=number min=0.01 max=100000 step=any required",
      ) +
      submit("Menge setzen") +
      '</form><div id="amounts"></div>',
  );
  const pairs = Object.entries(pref("inventory"));
  $("#amounts").innerHTML = pairs
    .map(([k, x], i) =>
      btn(
        "dropQty:" + i,
        esc(x.name) + " · " + number(x.q) + " " + esc(x.unit) + " ×",
      ),
    )
    .join("");
  $("#amountForm").onsubmit = (e) => {
    e.preventDefault();
    const x = list[+val(e.target, "ingredient")],
      q = +val(e.target, "qty");
    if (x.name.length > 100) return alert("Name zu lang.");
    write("inventory")[priceKey(x.name, x.unit)] = {
      name: x.name,
      unit: x.unit,
      q,
    };
    save("Vorratsmenge");
    render();
    quantityForm();
  };
}
function needs(ids, visit) {
  const used = new Map();
  ids.forEach((id, i) => {
    const day = week + i;
    if (off(day) === "away") return;
    for (const [recipe, midday] of [
      [lunch(day), true],
      [off(day) ? null : id, false],
    ]) {
      if (typeof recipe !== "number" || !recipes[recipe]) continue;
      for (const { name, unit, q } of recipes[recipe].items) {
        if (stockMatch(name)) continue;
        const key = priceKey(name, unit);
        const remaining = Math.max(
          0,
          (pref("inventory")[key]?.q || 0) - (used.get(key) || 0),
        );
        used.set(key, (used.get(key) || 0) + q);
        const amount = +(q - Math.min(remaining, q)).toFixed(2);
        if (amount > 0) visit(name, unit, amount, i, recipe, midday);
      }
    }
  });
}
function estimate(ids) {
  const totals = new Map();
  needs(ids, (name, unit, q) => {
    const key = priceKey(name, unit);
    const x = totals.get(key) || { ...pack(name, unit), q: 0 };
    x.q += q;
    totals.set(key, x);
  });
  let cost = entries().reduce((s, [, x]) => s + x.price, 0),
    waste = 0;
  for (const x of totals.values()) {
    const count = Math.ceil(x.q / x.size);
    cost += count * x.cost;
    waste += (count - x.q / x.size) * x.cost;
  }
  return { cost, waste };
}
const limitFor = (i) => pref("limits")[i] ?? (i < 5 ? 30 : 0);
function nearMeals(a, b) {
  if (!a || !b) return false;
  return (
    starch(a) === starch(b) ||
    (a.variation &&
      b.variation &&
      (a.id % 10 === b.id % 10 ||
        Math.floor(a.id / 10) === Math.floor(b.id / 10)))
  );
}
function planPreview() {
  let best = null,
    low = Infinity;
  for (let k = 0; k < 8; k++) {
    const ids = suggest();
    if (!ids) break;
    const { cost, waste } = estimate(ids),
      max = pref("budget").max;
    const score =
      (max ? Math.max(0, cost - max) * 10 : 0) +
      waste * 0.4 +
      cost * 0.02 +
      ids.reduce(
        (v, id, i) =>
          v + (i && nearMeals(recipes[id], recipes[ids[i - 1]]) ? 5 : 0),
        0,
      );
    if (score < low) {
      best = ids;
      low = score;
    }
  }
  return best;
}
function priceHint(ids) {
  const max = pref("budget").max,
    price = estimate(ids).cost;
  return (
    '<p class="quote">Woche ≈ CHF ' +
    price.toFixed(2) +
    (max
      ? " / " + number(max) + (price > max ? " · über Budget" : " · im Budget")
      : "") +
    "</p>"
  );
}
function calendarExport(i = -1) {
  const events = [];
  plan.forEach((id, j) => {
    if (i >= 0 && i !== j) return;
    const day = week + j;
    if (off(day) === "away") return;
    for (const [slot, recipe] of [
      ["Mittag", lunch(day)],
      ["Abend", off(day) || id],
    ]) {
      if (recipe == null) continue;
      const start = dateISO(day).replaceAll("-", ""),
        end = dateISO(day + 1).replaceAll("-", "");
      const text = slot + " · " + titleFor(recipe),
        url = new URL("https://kebohn.github.io/recipe-planer/tag.html");
      url.searchParams.set("datum", dateISO(day));
      const g = new URLSearchParams({
        action: "TEMPLATE",
        text,
        dates: start + "/" + end,
        details: url.href,
      });
      events.push({
        start,
        end,
        text,
        url: url.href,
        link: "https://calendar.google.com/calendar/render?" + g,
        slot,
      });
    }
  });
  show(
    "<h2>Kalenderexport</h2><p>" +
      (i < 0 ? range() : calendarLabel(week + i)) +
      " · Einmalige Kopie. Änderungen in Tischzeit werden nicht nachgetragen.</p>" +
      (events.length
        ? btn(
            "download",
            "Apple / Google · .ics herunterladen",
            "",
            "primary",
          ) +
          "<h3>Einzeln in Google Kalender öffnen</h3>" +
          events
            .map(
              (x) =>
                '<a class="event-link" target="_blank" rel="noopener noreferrer" href="' +
                esc(x.link) +
                '">' +
                x.start.slice(-2) +
                ". " +
                x.text +
                icon("next") +
                "</a>",
            )
            .join("")
        : "Keine Mahlzeiten geplant."),
  );
  if (!events.length) return;
  const plain = (s) => {
    const t = document.createElement("textarea");
    t.innerHTML = s;
    return t.value
      .replace(/\\/g, "\\\\")
      .replace(/[,;]/g, (c) => "\\" + c)
      .replace(/[\r\n]+/g, "\\n");
  };
  $('[data-a="download"]').onclick = () => {
    const stamp =
      new Date().toISOString().replace(/[-:]/g, "").split(".")[0] + "Z";
    const lines = [
      "BEGIN:VCALENDAR",
      "VERSION:2.0",
      "PRODID:-//Tischzeit//Familie//DE",
      ...events.flatMap((x) => [
        "BEGIN:VEVENT",
        "UID:" + x.slot + x.start + "@kebohn.github.io",
        "DTSTAMP:" + stamp,
        "DTSTART;VALUE=DATE:" + x.start,
        "DTEND;VALUE=DATE:" + x.end,
        "SUMMARY:" + plain(x.text),
        "URL:" + x.url,
        "END:VEVENT",
      ]),
      "END:VCALENDAR",
      "",
    ];
    const body = lines
      .map((line) => line.match(/.{1,18}/gu)?.join("\r\n ") || "")
      .join("\r\n");
    const a = document.createElement("a");
    a.href = URL.createObjectURL(
      new Blob([body], { type: "text/calendar;charset=utf-8" }),
    );
    a.download = "Tischzeit-" + events[0].start + ".ics";
    a.click();
    setTimeout(() => URL.revokeObjectURL(a.href), 5000);
  };
}
async function usePasskey(reg) {
  if (!window.PublicKeyCredential || !window.SimpleWebAuthnBrowser)
    return alert(
      "Passkeys sind hier nicht verfügbar. Verwende GitHub oder einen Einmalcode.",
    );
  const name = reg
    ? prompt(
        "Name für deinen persönlichen Passkey im gemeinsamen Haushalt",
      )?.trim()
    : "";
  if (reg && !name) return;
  if (reg && !/^[\p{L}\p{N} ._-]{1,36}$/u.test(name))
    return alert("Bitte einen Namen mit maximal 36 Zeichen wählen.");
  const key = reg ? familyKey : deviceKey(),
    data = { action: "passkey", step: reg ? "register" : "login", name };
  try {
    const { options } = await request(data, key);
    const response = await (
      reg
        ? SimpleWebAuthnBrowser.startRegistration
        : SimpleWebAuthnBrowser.startAuthentication
    )({ optionsJSON: options });
    const answer = await request(
      { ...data, challenge: options.challenge, response },
      key,
    );
    if (reg && answer.ok) {
      familyMenu();
      return alert("Passkey für " + name + " gespeichert.");
    }
    if (!/^[0-9a-f]{64}$/.test(answer.deviceKey)) throw Error();
    localStorage.tischzeitFamily = answer.deviceKey;
    location.reload();
  } catch {
    alert(
      "Passkey nicht verfügbar oder abgebrochen. Alternativ GitHub oder Gerätecode verwenden.",
    );
  }
}
async function getOffers(index) {
  const box = $("#offers"),
    code = $("#barcode").value.trim();
  if (!/^\d{8,14}$/.test(code))
    return (box.textContent = "Barcode mit 8 bis 14 Ziffern eintragen.");
  box.textContent = "Suche …";
  try {
    const { offers } = await request({ action: "barcode", code }, deviceKey());
    box.textContent = "";
    if (!offers.length)
      return (box.textContent =
        "Keine Meldung für Coop oder Migros verfügbar.");
    for (const x of offers) {
      const b = document.createElement("button");
      b.type = "button";
      b.className = "put";
      const description = [x.store, x.place, x.date]
        .filter(Boolean)
        .join(" · ");
      b.textContent = [
        description,
        x.name,
        (x.q || "") + " " + (x.unit || ""),
        "CHF " + x.price,
      ].join(" · ");
      b.onclick = () => {
        const f = $("#pricing"),
          unit = String(x.unit).toLowerCase(),
          target = rows[index].unit;
        const factor =
          unit === target
            ? 1
            : unit === "kg" && target === "g"
              ? 1000
              : unit === "l" && target === "ml"
                ? 1000
                : 0;
        if (factor && x.q > 0) f.elements.size.value = x.q * factor;
        f.elements.cost.value = x.price;
        selectedPrice = cleanText(description).slice(0, 140);
        box.textContent = "Packungsgrösse und Preis prüfen, dann speichern.";
      };
      box.append(b);
    }
  } catch {
    box.textContent = "Preisdienst nicht erreichbar.";
  }
}
function extraAction(action, n) {
  switch (action) {
    case "enlarge":
      show(
        "<h2>" +
          recipes[n].title +
          '</h2><div class="enlarged">' +
          photo(n) +
          "</div>",
      );
      break;
    case "nextWeek":
      focusCalendar(monday + 7);
      view = 0;
      calendarMode = "weekly";
      render();
      generateWeek();
      break;
    case "options":
      familyOptions();
      break;
    case "slot":
      slotPanel(n);
      break;
    case "lunch":
      lunchTarget = n;
      target = -1;
      show("<h2>Mittag · " + days[n] + "</h2>" + search());
      results();
      break;
    case "lunchPick":
      slotSet(lunchTarget, n, true);
      lunchTarget = null;
      break;
    case "lunchView":
      detail(lunch(week + n), -1);
      break;
    case "removeLunch":
      slotSet(n, null, true);
      break;
    case "restoreMeal":
      slotSet(n, null);
      break;
    case "out":
    case "away":
    case "left":
      slotSet(n, action);
      break;
    case "move":
      movingFrom = n;
      show(
        "<h2>Tag tauschen</h2>" +
          days
            .map((d, i) =>
              i === n
                ? ""
                : btn(
                    "moveTo:" + i,
                    d + " · " + titleFor(off(week + i) || plan[i]),
                    "",
                    "put",
                  ),
            )
            .join(""),
      );
      break;
    case "moveTo":
      swapDays(movingFrom, n);
      break;
    case "exportDay":
      calendarExport(n);
      break;
    case "export":
      calendarExport();
      break;
    case "qty":
      quantityForm();
      break;
    case "dropQty":
      delete write("inventory")[Object.keys(pref("inventory"))[n]];
      save("Vorratsmenge");
      render();
      quantityForm();
      break;
    case "offers":
      getOffers(n);
      break;
    case "kid":
      write("kids")[currentRecipe] = n;
      save("Kinderbewertung");
      modal.querySelector(".kitchen.kids")?.remove();
      modal
        .querySelector(".rating")
        .insertAdjacentHTML("afterend", kidPanel(currentRecipe));
      modal.querySelector(".kitchen.kids").open = true;
      break;
    case "registerKey":
      usePasskey(true);
      break;
    case "loginKey":
      usePasskey(false);
      break;
    default:
      return false;
  }
  return true;
}
function dayActions(i) {
  return (
    '<div class="slot-line">' +
    (lunch(week + i) != null && off(week + i) !== "away"
      ? btn("slot:" + i, slotNote(week + i))
      : "") +
    btn("slot:" + i, icon("calendar") + " Mahlzeiten") +
    "</div>"
  );
}
function initGestures() {
  let drag = null,
    hold,
    suppress = 0;
  const clear = () => {
    clearTimeout(hold);
    drag = null;
    document
      .querySelectorAll(".lifting,.landing")
      .forEach((x) => x.classList.remove("lifting", "landing"));
  };
  const hit = (x, y) =>
    document.elementFromPoint(x, y)?.closest("article[data-index-day]");
  document.addEventListener("pointerdown", (e) => {
    clear();
    if (
      view !== 0 ||
      modal.open ||
      !e.isPrimary ||
      e.button !== 0 ||
      !e.target.closest("main") ||
      e.target.closest("input,select,textarea,details,.swap")
    )
      return;
    const card = e.target.closest("article[data-index-day]");
    if (!card && e.pointerType === "mouse") return;
    drag = { x: e.clientX, y: e.clientY, card, id: e.pointerId };
    if (card)
      hold = setTimeout(() => {
        if (drag) {
          drag.active = true;
          card.classList.add("lifting");
        }
      }, 450);
  });
  document.addEventListener("pointermove", (e) => {
    if (!drag || drag.id !== e.pointerId) return;
    const dx = e.clientX - drag.x,
      dy = e.clientY - drag.y;
    if (Math.hypot(dx, dy) > 10) {
      clearTimeout(hold);
      if (drag.card && (e.pointerType === "mouse" || drag.active)) {
        drag.active = true;
        drag.card.classList.add("lifting");
        document.querySelector(".landing")?.classList.remove("landing");
        hit(e.clientX, e.clientY)?.classList.add("landing");
      }
    }
  });
  document.addEventListener(
    "touchmove",
    (e) => {
      if (drag?.active && e.cancelable) e.preventDefault();
    },
    { passive: false },
  );
  document.addEventListener("pointercancel", clear);
  document.addEventListener("pointerup", (e) => {
    if (!drag || drag.id !== e.pointerId) return;
    const { card, x, y, active } = drag,
      dx = e.clientX - x,
      dy = e.clientY - y,
      end = hit(e.clientX, e.clientY);
    clear();
    if (active) {
      suppress = Date.now() + 380;
      const i = +card.dataset.indexDay;
      if (end && end !== card) swapDays(i, +end.dataset.indexDay);
      else slotPanel(i);
    } else if (Math.abs(dx) > 65 && Math.abs(dx) > Math.abs(dy) * 1.7) {
      suppress = Date.now() + 380;
      document
        .querySelector('.dates [data-a="' + (dx < 0 ? "next" : "prev") + '"]')
        ?.click();
    }
  });
  document.addEventListener(
    "click",
    (e) => {
      if (e.isTrusted && Date.now() < suppress) {
        e.preventDefault();
        e.stopImmediatePropagation();
      }
    },
    true,
  );
  document.addEventListener("contextmenu", (e) => {
    if (e.target.closest("[data-index-day]")) e.preventDefault();
  });
}

;
// Menge ohne Einheit = Gramm, m = ml, x = Stück, t = TL
const baseRecipes = `
Penne mit Linsenbolognese|25|320 Vollkornpenne,150 Rote Linsen,250 Rüebli,500 Passata,1x Zwiebel,1t Oregano|Zwiebel fein würfeln und Rüebli raffeln. Beides in Öl andünsten. / Linsen abspülen, mit Passata, Oregano und 400 ml Wasser zugeben. 15–20 Minuten weich köcheln, bei Bedarf Wasser ergänzen. / Parallel Penne nach Packung kochen, abgiessen und mit der Sauce mischen.
Poulet mit Broccoli und Reis|25|260 Basmatireis,400 Pouletbrust,500 Broccoli,150 Rüebli,100m Halbrahm|Reis nach Packung garen. Broccoli in kleine Röschen und Rüebli in dünne Scheiben schneiden. / Poulet klein würfeln und in Öl rundum anbraten. Gemüse und 100 ml Wasser zugeben. / Zugedeckt 10 Minuten dünsten, bis das Poulet durchgegart ist. Rahm kurz mitköcheln und mit Reis servieren.
Kartoffel-Spinat-Tortilla|30|700 Kartoffeln,300 Blattspinat,7x Eier,80 Reibkäse,250 Tomaten|Kartoffeln in dünne Scheiben schneiden und 8 Minuten vorkochen. Abgiessen. / Spinat in einer grossen geölten Pfanne zusammenfallen lassen. Kartoffeln untermischen. / Eier mit Käse verquirlen und darübergiessen. Zugedeckt bei kleiner Hitze 12–15 Minuten vollständig stocken lassen. Mit klein geschnittenen Tomaten servieren.
Zitronen-Orzo mit Lachs|25|300 Orzo,400 Lachsfilet,300 Erbsen (TK),200 Zucchetti,1x Zitrone,100 Frischkäse|Orzo nach Packung kochen. Erbsen die letzten 5 Minuten mitgaren. Etwas Kochwasser aufheben. / Zucchetti und entgräteten Lachs würfeln. In Öl 7–9 Minuten braten, bis der Fisch durch ist. / Orzo und Erbsen mit Frischkäse und etwas Kochwasser mischen. Lachs und Gemüse unterheben, mit Zitronensaft abschmecken.
Bohnen-Mais-Quesadillas|20|4x Vollkorntortillas,300 Schwarze Bohnen (gekocht),150 Mais,150 Reibkäse,300 Tomaten,150 Naturjoghurt|Bohnen abspülen, abtropfen und zerdrücken. Mit abgetropftem Mais mischen. / Tortillas zur Hälfte mit Bohnen und Käse belegen, zusammenklappen und in zwei Pfannen pro Seite 2–3 Minuten rösten. / In Dreiecke schneiden. Tomaten fein würfeln und mit Joghurt dazu reichen.
Rüebli-Couscous mit Kichererbsen|20|250 Vollkorncouscous,400 Rüebli,400 Kichererbsen (gekocht),200 Naturjoghurt,1x Zitrone|Couscous nach Packung mit kochendem Wasser übergiessen und quellen lassen. / Rüebli raffeln und 6 Minuten in Öl weich dünsten. Abgespülte Kichererbsen leicht zerdrücken und mitwärmen. / Mit Couscous mischen. Joghurt mit Zitronensaft verrühren und darübergeben.
Gnocchi mit Spinat und Ricotta|15|700 Gnocchi,400 Blattspinat,250 Ricotta,200 Tomaten|Gnocchi nach Packung garen und abgiessen. / Tomaten würfeln und in Öl 3 Minuten dünsten. Spinat zugeben und zusammenfallen lassen. / Ricotta mit einem Schuss Wasser einrühren. Gnocchi darin erwärmen.
Rindsnudeln mit Rüebli|25|300 Eiernudeln,350 Rindshackfleisch,400 Rüebli,200 Erbsen (TK),2t Sojasauce|Nudeln nach Packung garen und abgiessen. / Hackfleisch in Öl krümelig durchbraten. Rüebli raffeln, mit Erbsen und 100 ml Wasser 8 Minuten mitgaren. / Nudeln unterheben und mild mit Sojasauce abschmecken.
Pita-Pizza Margherita|20|4x Vollkornpita,200 Passata,250 Mozzarella,250 Tomaten,250 Zucchetti,1t Oregano|Ofen auf 220 °C Ober- und Unterhitze vorheizen. Zucchetti fein raffeln und ausdrücken. / Pitas mit Passata bestreichen. Mit Zucchetti, dünnen Tomatenscheiben, Mozzarella und Oregano belegen. / Auf einem Blech 10–12 Minuten backen.
Poulet-Spaghetti mit Zucchetti|25|320 Vollkornspaghetti,400 Pouletbrust,500 Zucchetti,150 Frischkäse,1x Zitrone|Spaghetti nach Packung garen. Eine Tasse Kochwasser zurückbehalten. / Poulet in feinen Streifen in Öl durchbraten. Zucchetti raffeln und 4 Minuten mitdünsten. / Frischkäse mit Kochwasser glatt rühren, untermischen und mit Zitronensaft abschmecken. Spaghetti dazugeben.
Süsskartoffel-Linsen-Suppe|30|500 Süsskartoffeln,200 Rüebli,180 Rote Linsen,150m Kokosmilch,200 Vollkornbrot,1t Mildes Curry|Gemüse schälen, klein würfeln und mit Curry in Öl andünsten. / Gewaschene Linsen und 900 ml Wasser zugeben und 20 Minuten weich kochen. / Mit Kokosmilch pürieren und zum Brot servieren.
Kabeljau auf Tomatenreis|30|400 Kabeljaufilet,260 Basmatireis,400 Passata,300 Peperoni,1x Zwiebel|Peperoni und Zwiebel klein würfeln, in Öl andünsten. Reis, Passata und 400 ml Wasser einrühren. / 6 Minuten köcheln, dabei umrühren. Entgräteten Fisch in kleinen Stücken auflegen. / Zugedeckt 10–12 Minuten sanft fertig garen, bis Fisch und Reis gar sind. Bei Bedarf Wasser ergänzen.
Cremiges Erbsenrisotto|30|300 Risottoreis,400 Erbsen (TK),200 Zucchetti,80 Reibkäse,1x Zwiebel,2t Gemüsebouillon|Bouillon in 1 l heissem Wasser auflösen. Zwiebel hacken und mit Reis in Öl glasig dünsten. / Nach und nach Bouillon unter Rühren zugeben. Nach 12 Minuten Erbsen und geraffelte Zucchetti einrühren. / Weitere 8–10 Minuten cremig garen und Käse unterrühren.
Udon mit Tofu und Gemüse|20|600 Udon (vorgegart),350 Tofu,300 Broccoli,200 Rüebli,3t Sojasauce|Tofu trocken tupfen, würfeln und in Öl goldbraun braten. Herausnehmen. / Kleine Broccoliröschen und dünne Rüeblistreifen mit 100 ml Wasser zugedeckt 7 Minuten dünsten. / Udon nach Packung erhitzen, mit Tofu und Sojasauce zum Gemüse geben und durchschwenken.
Kartoffelsalat mit Ei und Gurke|30|800 Kartoffeln,6x Eier,350 Gurke,200 Naturjoghurt,1x Zitrone,15 Schnittlauch|Kartoffeln klein würfeln, in Wasser 12–15 Minuten weich kochen und abgiessen. / Parallel Eier 10 Minuten hart kochen, abschrecken, schälen und klein schneiden. / Gurke fein hobeln. Joghurt mit Zitronensaft und gehacktem Schnittlauch mischen. Alles lauwarm vermengen.
Penne mit Broccoli und weissen Bohnen|20|320 Vollkornpenne,500 Broccoli,300 Weisse Bohnen (gekocht),1x Zitrone,60 Reibkäse|Penne nach Packung kochen, kleine Broccoliröschen die letzten 6 Minuten mitgaren. / Abgespülte Bohnen mit 150 ml Kochwasser, Zitronensaft und Käse pürieren. / Penne und Broccoli abgiessen, mit der Creme erhitzen.
Kürbis-Couscous mit Feta|25|260 Vollkorncouscous,500 Kürbis (gewürfelt),150 Feta,250 Kichererbsen (gekocht),1x Zitrone|Kürbis in kleinen Würfeln mit Öl und etwas Wasser zugedeckt 12 Minuten weich dünsten. / Couscous nach Packung quellen lassen. Abgespülte Kichererbsen mit dem Kürbis erwärmen. / Alles mischen und mit zerbröseltem Feta und Zitronensaft servieren.
Bunte Poulet-Wraps|25|6x Vollkorntortillas,400 Pouletbrust,300 Peperoni,200 Gurke,150 Naturjoghurt,1t Paprika mild|Peperoni und Poulet in schmale Streifen schneiden. / Poulet mit Paprika in Öl anbraten. Peperoni dazugeben und braten, bis das Fleisch durch und die Peperoni weich sind. / Tortillas erwärmen, mit Joghurt bestreichen und mit fein geschnittener Gurke und Pouletgemüse einrollen.
Milde Shakshuka mit Brot|25|6x Eier,600 Passata,300 Peperoni,1x Zwiebel,300 Vollkornbrot,1t Paprika mild|Zwiebel und Peperoni fein würfeln und 5 Minuten in Öl weich dünsten. / Paprika und Passata einrühren, 5 Minuten köcheln. Sechs Mulden formen. / Eier einzeln hineingeben. Zugedeckt 10–12 Minuten vollständig stocken lassen. Brot dazu reichen.
Lachs-Tagliatelle mit Spinat|25|320 Tagliatelle,400 Lachsfilet,400 Blattspinat,150m Halbrahm,1x Zitrone|Tagliatelle nach Packung kochen und abgiessen. / Entgräteten Lachs würfeln und in Öl durchbraten. Herausheben. / Spinat in der Pfanne zusammenfallen lassen. Rahm zugeben und kurz einkochen. Mit Pasta, Lachs und etwas Zitronensaft mischen.
Gemüsetätschli mit Joghurtdip|30|350 Zucchetti,300 Rüebli,3x Eier,150 Haferflocken fein,250 Naturjoghurt,15 Schnittlauch|Zucchetti und Rüebli fein raffeln und gut ausdrücken. / Mit Eiern und Haferflocken vermengen, 5 Minuten quellen lassen. Zwölf flache Tätschli formen. / In zwei geölten Pfannen pro Seite etwa 5 Minuten durchbraten. Joghurt mit gehacktem Schnittlauch mischen und dazu reichen.
Kichererbsen-Curry mit Reis|25|250 Basmatireis,450 Kichererbsen (gekocht),300 Blumenkohl,200 Rüebli,250m Kokosmilch,2t Mildes Curry|Reis nach Packung kochen. Blumenkohl klein teilen und Rüebli fein schneiden. / Gemüse mit Curry in Öl andünsten. Kokosmilch und 150 ml Wasser zugiessen, 12 Minuten köcheln. / Abgespülte Kichererbsen 5 Minuten mitgaren und mit Reis servieren.
Pilzspätzli mit Käse|20|700 Spätzli (frisch),400 Champignons,200 Blattspinat,100 Reibkäse,100m Halbrahm|Champignons in Scheiben schneiden und in Öl kräftig anbraten. / Spätzli dazugeben und nach Packung braten. Spinat unterheben und zusammenfallen lassen. / Rahm unterrühren und den Käse darin schmelzen lassen.
Mildes Chili mit Rind|25|300 Rindshackfleisch,300 Kidneybohnen (gekocht),400 Passata,200 Peperoni,150 Mais,200 Basmatireis,1t Paprika mild|Reis nach Packung kochen. Hackfleisch krümelig durchbraten. / Peperoni fein würfeln und mit Paprika und Passata dazugeben. 10 Minuten köcheln. / Bohnen und Mais abtropfen lassen, 5 Minuten mitköcheln und mit Reis anrichten.
Spinat-Crêpes mit Frischkäse|30|200 Vollkornmehl,400m Milch,4x Eier,400 Blattspinat,150 Frischkäse,250 Tomaten|Mehl, Milch und Eier glatt rühren. Spinat in einer Pfanne dünsten und mit Frischkäse mischen. / In zwei geölten Pfannen acht dünne Crêpes von beiden Seiten ausbacken. / Mit Spinat füllen, aufrollen und mit gewürfelten Tomaten servieren.
Quinoa-Pfanne mit Poulet|25|250 Quinoa,400 Pouletbrust,350 Peperoni,200 Zucchetti,1x Zitrone|Quinoa abspülen und nach Packung garen. Gemüse klein würfeln. / Poulet klein schneiden und in Öl rundum anbraten. Gemüse 8 Minuten mitbraten, bis das Poulet gar ist. / Quinoa untermischen und mit Zitronensaft abrunden.
Blumenkohl-Makkaroni|25|320 Makkaroni,600 Blumenkohl,200m Milch,120 Reibkäse,150 Erbsen (TK)|Blumenkohl in kleinen Röschen 12 Minuten weich kochen und abgiessen. / Parallel Makkaroni garen, Erbsen die letzten 5 Minuten mitkochen und abgiessen. / Blumenkohl mit Milch pürieren, Käse darin schmelzen und mit den Erbsen-Makkaroni mischen.
Fisch-Tacos mit Rotkohl|25|6x Vollkorntortillas,400 Kabeljaufilet,250 Rotkohl,200 Rüebli,200 Naturjoghurt,1x Zitrone|Rotkohl sehr fein hobeln, Rüebli raffeln. Beides in Öl mit etwas Wasser 8 Minuten weich dünsten. / Entgräteten Kabeljau in Streifen in einer zweiten Pfanne vollständig durchbraten. / Joghurt mit Zitronensaft verrühren. Warme Tortillas mit Gemüse, Fisch und Sauce füllen.
Rotes Linsen-Dal mit Reis|25|220 Rote Linsen,220 Basmatireis,250 Rüebli,300 Passata,200m Kokosmilch,2t Mildes Curry|Reis nach Packung kochen. Rüebli raffeln und mit Curry in Öl dünsten. / Linsen abspülen und mit Passata, Kokosmilch und 450 ml Wasser zugeben. / Unter Rühren 18–20 Minuten weich köcheln. Bei Bedarf Wasser ergänzen und mit Reis servieren.
Zucchettisuppe mit Croûtons|25|600 Zucchetti,400 Kartoffeln,300 Weisse Bohnen (gekocht),200 Vollkornbrot,100 Frischkäse,2t Gemüsebouillon|Kartoffeln und Zucchetti klein würfeln. Mit Bouillon in 700 ml Wasser 15 Minuten weich kochen. / Brot klein würfeln und in Öl leicht rösten. / Abgespülte Bohnen in der Suppe erhitzen, mit Frischkäse pürieren und mit Brotwürfeln servieren.
Tomaten-Mozzarella-Gnocchi|15|700 Gnocchi,400 Passata,250 Tomaten,200 Mozzarella,1t Oregano|Gnocchi nach Packung garen. Tomaten klein schneiden. / Tomaten, Oregano und Passata in einer Pfanne 6 Minuten köcheln. / Gnocchi untermischen und gewürfelten Mozzarella zugedeckt anschmelzen lassen.
Gebratener Reis mit Tofu|25|260 Basmatireis,350 Tofu,300 Rüebli,200 Erbsen (TK),3t Sojasauce|Reis nach Packung kochen und ausdampfen lassen. / Tofu würfeln und in Öl rösten. Geraffelte Rüebli und Erbsen mit wenig Wasser 7 Minuten mitgaren. / Reis dazugeben, kurz anbraten und mit Sojasauce abschmecken.
Broccoli-Kartoffel-Pfanne|25|750 Kartoffeln,500 Broccoli,150 Reibkäse,200 Hüttenkäse,15 Schnittlauch|Kartoffeln klein würfeln und 12 Minuten kochen. Kleine Broccoliröschen die letzten 6 Minuten mitgaren. / Abgiessen, in Öl kurz anbraten und Reibkäse unter einem Deckel darauf schmelzen lassen. / Hüttenkäse mit geschnittenem Schnittlauch verrühren und dazu reichen.
Poulet-Orzo mit Erbsen|25|300 Orzo,400 Pouletbrust,300 Erbsen (TK),200 Rüebli,100 Frischkäse|Poulet in kleinen Würfeln in Öl vollständig durchbraten und beiseitestellen. / Rüebli raffeln und mit Orzo und 750 ml Wasser aufkochen. Nach Packungszeit unter Rühren garen, die letzten 5 Minuten Erbsen zugeben. / Bei Bedarf Wasser nachgiessen. Frischkäse und Poulet unterheben und erhitzen.
Minestrone mit weissen Bohnen|25|350 Weisse Bohnen (gekocht),400 Passata,200 Rüebli,250 Zucchetti,200 Orzo,2t Gemüsebouillon|Rüebli und Zucchetti klein würfeln und in Öl andünsten. / Mit Passata, Bouillon und 900 ml Wasser 7 Minuten köcheln. / Orzo nach Packungszeit in der Suppe garen. Abgespülte Bohnen die letzten 5 Minuten mitwärmen.
Lachs mit Gurken-Kartoffel-Salat|30|400 Lachsfilet,800 Kartoffeln,400 Gurke,200 Naturjoghurt,1x Zitrone,15 Dill|Kartoffeln würfeln und 15 Minuten weich kochen. / Entgräteten Lachs in kleinen Stücken in Öl vollständig durchbraten. Gurke dünn hobeln. / Joghurt mit gehacktem Dill und Zitronensaft mischen. Abgegossene Kartoffeln und Gurke darin wenden, Lachs darauf anrichten.
Penne mit Peperoni und Feta|20|320 Vollkornpenne,500 Peperoni,150 Feta,200 Passata,150 Weisse Bohnen (gekocht)|Penne nach Packung kochen und abgiessen. / Peperoni klein würfeln und in Öl 6 Minuten dünsten. Passata und abgespülte Bohnen 5 Minuten mitköcheln. / Mit der Hälfte des Fetas pürieren. Mit Penne mischen und übrigen Feta darüberbröseln.
Gemüsenudeln mit Ei|20|300 Eiernudeln,5x Eier,250 Rüebli,250 Zucchetti,150 Erbsen (TK),2t Sojasauce|Nudeln nach Packung kochen und abgiessen. / Gemüse raffeln und mit Erbsen in Öl 7 Minuten dünsten. / Verquirlte Eier dazugeben und unter Rühren vollständig stocken lassen. Nudeln und Sojasauce untermischen.
Falafel-Pita mit Hummus|20|4x Vollkornpita,320 Falafel (frisch),150 Hummus,250 Gurke,300 Tomaten,100 Naturjoghurt|Falafel nach Packung durchgaren und zerteilen. / Gurke und Tomaten fein würfeln. Pitas erwärmen und aufschneiden. / Innen mit Hummus bestreichen, mit Gemüse und Falafel füllen und mit Joghurt garnieren.
Spaghetti mit Rüebli und Linsen|20|320 Vollkornspaghetti,350 Linsen (gekocht),350 Rüebli,400 Passata,1t Oregano|Spaghetti nach Packung garen. / Rüebli fein raffeln und in Öl 5 Minuten dünsten. Passata, abgespülte Linsen und Oregano zugeben. / 10 Minuten köcheln, die Sauce teilweise pürieren und mit den abgetropften Spaghetti mischen.
Süsskartoffel-Linsensalat mit Halloumi|35|200 Grüne Linsen (trocken),1x Fenchel,1x Zwiebel,2x Kleine Süsskartoffeln,2e Olivenöl,2e Balsamico-Essig,1x Knoblauchzehe,250 Halloumi|Die Linsen in Wasser nach Packungsangabe etwa 30 Minuten weich kochen. Abgiessen und kurz abspülen. Währenddessen die geschälten Süsskartoffeln klein würfeln. Fenchel ohne Strunk und Zwiebel in feine Streifen schneiden. / Das Gemüse in 1 EL Olivenöl anbraten. Mit Pfeffer und bis zu ½ TL Salz würzen. Zugedeckt bei kleiner Hitze in etwa 12–15 Minuten weich dünsten. Bei Bedarf etwas Wasser zugeben. / Halloumi würfeln und in einer zweiten Pfanne rundum goldbraun braten. Den fein gehackten Knoblauch mit Balsamico und dem übrigen Öl verrühren. Linsen und Gemüse darin wenden und lauwarm mit Halloumi anrichten.
Kürbissuppe mit Crème fraîche und Kürbiskernen|30|800 Kürbis (gewürfelt),300 Kartoffeln,200 Rüebli,1x Zwiebel,2t Gemüsebouillon,150 Crème fraîche,30 Kürbiskerne|Zwiebel hacken. Kartoffeln und Rüebli schälen und wie den Kürbis in etwa 1,5 cm kleine Würfel schneiden. Zwiebel in etwas Rapsöl glasig dünsten. Gemüse dazugeben und 2 Minuten mitdünsten. / Bouillon in 900 ml heissem Wasser auflösen und dazugiessen. Zugedeckt 15–20 Minuten weich kochen. Währenddessen die Kürbiskerne in einer trockenen Pfanne kurz rösten. / Suppe fein pürieren, zwei Drittel der Crème fraîche einrühren und nach Bedarf etwas Wasser ergänzen. Mit dem Rest der Crème fraîche und den Kernen servieren. Für kleine Kinder die Kerne fein mahlen oder weglassen.
Spinatquiche mit Käse|50|1x Kuchenteig (rund 32 cm),500 Blattspinat,1x Zwiebel,3x Eier,200m Halbrahm,100 Reibkäse,1p Muskatnuss|Ofen auf 200 °C Ober- und Unterhitze vorheizen. Zwiebel fein hacken und in etwas Öl andünsten. Gewaschenen Spinat nach und nach zugeben und zusammenfallen lassen. Gut abtropfen lassen, ausdrücken und grob hacken. / Ein rundes Blech von 28 cm mit Teig und Backpapier auslegen. Boden mit einer Gabel einstechen. Spinat und Zwiebel darauf verteilen. Eier mit Halbrahm, Reibkäse und einer Prise Muskat verquirlen und darübergiessen. / Auf der unteren Schiene 30–35 Minuten backen, bis der Guss auch in der Mitte fest und der Rand goldbraun ist. Vor dem Anschneiden kurz ruhen lassen.
Älplermagronen mit Apfelmus|30|280 Makkaroni,400 Kartoffeln,2x Zwiebel,120 Reibkäse,150m Halbrahm,300 Apfelmus|Kartoffeln klein würfeln und 5 Minuten vorkochen. Makkaroni zugeben und nach Packung fertig garen. / Zwiebeln in Ringen in Öl 10 Minuten goldbraun braten. / Nudeln und Kartoffeln abgiessen. Rahm und Käse unterrühren, mit Zwiebeln und Apfelmus servieren.
Rösti mit Spiegelei und Rüebli|25|900 Kartoffeln (gekocht),4x Eier,350 Rüebli,150 Naturjoghurt,1x Zitrone|Kartoffeln grob raffeln. In zwei geölten Pfannen flach drücken und auf jeder Seite etwa 8 Minuten braten. / Rüebli fein raffeln, mit Joghurt und Zitronensaft vermischen. / Rösti warm stellen. Eier in der Pfanne zugedeckt durchbraten und mit dem Salat dazugeben.
Lauch-Rüebli-Wähe|50|1x Kuchenteig (rund 32 cm),300 Lauch,250 Rüebli,3x Eier,200m Milch,100 Reibkäse|Ofen auf 200 °C Ober- und Unterhitze vorheizen. Lauchringe und geraffelte Rüebli 6 Minuten dünsten. / Teig in ein 28-cm-Blech legen, einstechen und Gemüse darauf verteilen. / Eier, Milch und Käse verrühren, darübergiessen und 30–35 Minuten backen, bis der Guss fest ist.
Pilzragout auf Polenta|20|250 Schnellkochpolenta,500 Champignons,1x Zwiebel,150m Halbrahm,80 Reibkäse|Zwiebel würfeln und mit geschnittenen Pilzen in Öl 8 Minuten braten. / Polenta nach Packung mit Wasser kochen, Käse unterziehen. / Halbrahm zu den Pilzen giessen, 4 Minuten einkochen und auf der Polenta anrichten.
Birnen-Käse-Toast|20|400 Vollkornbrot,2x Birne,180 Reibkäse,300 Rüebli,150 Naturjoghurt|Ofen auf 210 °C vorheizen. Birnen entkernen und sehr dünn schneiden. / Brotscheiben mit Birnen und Käse belegen und 10 Minuten überbacken. / Rüebli fein raffeln, mit Joghurt mischen und zum Toast reichen.
Zucchetti-Tomaten-Gratin|40|500 Zucchetti,400 Tomaten,500 Kartoffeln (gekocht),200 Mozzarella,1t Oregano|Ofen auf 210 °C vorheizen. Gemüse und Kartoffeln dünn schneiden. / In einer geölten Form abwechselnd schichten und mit Oregano würzen. / Mozzarella darauf verteilen und 25–30 Minuten goldbraun backen.
Randenrisotto mit Frischkäse|30|300 Risottoreis,400 Randen (gekocht),1x Zwiebel,2t Gemüsebouillon,150 Frischkäse|Zwiebel hacken und mit Reis in Öl glasig dünsten. Bouillon in 1 l heissem Wasser auflösen. / Unter Rühren nach und nach angiessen. Nach 15 Minuten fein gewürfelte Randen zugeben. / Noch 6–8 Minuten garen und Frischkäse unterheben.
Spinat-Gnocchi mit Salbei|45|500 Kartoffeln (gekocht),250 Blattspinat,180 Vollkornmehl,1x Eier,10 Salbei,70 Reibkäse|Spinat dünsten, ausdrücken und fein hacken. Kartoffeln zerdrücken und mit Spinat, Ei und Mehl verkneten. / Rollen formen und in kleine Stücke schneiden. Portionsweise in siedendem Wasser garen, nach dem Aufsteigen noch 2 Minuten ziehen lassen. / Salbei in Öl erwärmen und Gnocchi darin schwenken. Mit Käse servieren.
Warmer Kartoffelsalat mit Ei und Lauch|25|800 Kartoffeln,300 Lauch,6x Eier,2e Olivenöl,2e Balsamico-Essig,1t Senf|Kartoffeln würfeln, 15 Minuten kochen. Feine Lauchringe die letzten 6 Minuten mitgaren. / Eier parallel 10 Minuten hart kochen, schälen und vierteln. / Öl, Essig und Senf mischen und mit dem abgetropften Gemüse vermengen. Eier darauflegen.
Rüebli-Hafer-Pancakes|25|300 Rüebli,200 Haferflocken fein,3x Eier,250m Milch,200 Naturjoghurt,200 Apfelmus|Rüebli fein raffeln und mit Haferflocken, Eiern und Milch verrühren. 5 Minuten quellen lassen. / In zwei geölten Pfannen kleine Pancakes pro Seite 3–4 Minuten durchbacken. / Joghurt und Apfelmus als Dip servieren.
Gemüselasagne mit Ricotta|55|250 Lasagneblätter,400 Zucchetti,250 Rüebli,700 Passata,300 Ricotta,100 Reibkäse|Ofen auf 200 °C vorheizen. Gemüse raffeln, kurz dünsten und mit Passata und 150 ml Wasser aufkochen. / Mit Lasagneblättern und Ricotta abwechselnd in eine Form schichten, mit Sauce abschliessen. / Käse darübergeben und 35–40 Minuten backen, bis die Pasta weich ist.
Kartoffel-Lauch-Gratin|45|850 Kartoffeln,400 Lauch,250m Milch,150m Halbrahm,120 Reibkäse|Ofen auf 200 °C vorheizen. Kartoffeln fein hobeln und Lauch in Ringe schneiden. / Mit Milch und Rahm unter Rühren 10 Minuten vorkochen. / In eine Form geben, Käse darüberstreuen und etwa 25 Minuten weich backen.
Farfalle Caprese|20|320 Farfalle,500 Tomaten,250 Mozzarella,15 Basilikum,2e Olivenöl|Farfalle nach Packung kochen und abgiessen. / Tomaten und Mozzarella klein würfeln, Basilikum hacken. / Alles mit Olivenöl und den lauwarmen Farfalle mischen.
Pilzomeletten|30|200 Vollkornmehl,400m Milch,4x Eier,450 Champignons,150 Frischkäse|Mehl, Milch und Eier glatt rühren. / Pilze in Scheiben schneiden und 8 Minuten anbraten. Frischkäse einrühren und warm halten. / In zwei geölten Pfannen dünne Omeletten beidseitig ausbacken und mit Pilzen füllen.
Käseschnitten mit Apfelsalat|20|400 Vollkornbrot,180 Reibkäse,2x Eier,80m Milch,300 Äpfel (Gala),250 Rüebli|Ofen auf 210 °C vorheizen. Käse mit Eiern und Milch vermengen. / Brot damit bestreichen und etwa 12 Minuten backen, bis die Masse gestockt ist. / Äpfel und Rüebli fein raffeln, mischen und dazu reichen.
Blumenkohl-Käsesuppe|25|650 Blumenkohl,300 Kartoffeln,2t Gemüsebouillon,100 Reibkäse,250 Vollkornbrot|Blumenkohl und Kartoffeln klein schneiden. Mit Bouillon und 850 ml Wasser 18 Minuten weich kochen. / Fein pürieren und den Käse bei kleiner Hitze einrühren. / Brot in Würfeln rösten und darüberstreuen.
Kürbis-Gnocchi mit Salbei|20|700 Gnocchi,500 Kürbis (gewürfelt),10 Salbei,100 Ricotta,60 Reibkäse|Kleine Kürbiswürfel mit Öl und 100 ml Wasser zugedeckt 12 Minuten dünsten. / Gnocchi nach Packung garen. Kürbis mit einer Gabel leicht zerdrücken. / Gehackten Salbei und Ricotta zum Kürbis geben, Gnocchi unterheben und mit Käse servieren.
Krautstiel-Wraps mit Hüttenkäse|25|6x Vollkorntortillas,500 Krautstiel,250 Rüebli,300 Hüttenkäse,1x Zitrone|Stiele fein würfeln und mit geraffelten Rüebli 6 Minuten dünsten. / Blätter in Streifen zugeben und weitere 5 Minuten garen. Hüttenkäse mit Zitronensaft mischen. / Tortillas erwärmen, mit beidem füllen und einrollen.
Broccoli-Käse-Muffins|35|300 Broccoli,200 Vollkornmehl,2t Backpulver,3x Eier,200m Milch,120 Reibkäse,150 Naturjoghurt|Ofen auf 190 °C vorheizen. Broccoli fein hacken und 4 Minuten vorgaren. / Mehl und Backpulver mischen, mit Eiern, Milch, Käse und abgetropftem Broccoli verrühren. / In zwölf gefetteten Muffinformen 22–25 Minuten durchbacken. Mit Joghurt servieren.
Auberginen-Pita mit Tomaten|25|4x Vollkornpita,350 Aubergine,300 Tomaten,200 Mozzarella,1t Oregano|Ofen auf 220 °C vorheizen. Aubergine klein würfeln und in Öl 8 Minuten weich braten. / Pitas mit gewürfelten Tomaten, Auberginen und Oregano belegen. / Mozzarella darauf verteilen und 8–10 Minuten backen.
Gefüllte Ofenkartoffeln|30|900 Kartoffeln (gekocht),250 Hüttenkäse,250 Rüebli,100 Reibkäse,15 Schnittlauch|Ofen auf 210 °C vorheizen. Kartoffeln halbieren und leicht aushöhlen. / Inneres mit fein geraffelten Rüebli, Hüttenkäse und Schnittlauch mischen und einfüllen. / Mit Reibkäse bestreuen und 15–20 Minuten überbacken.
Gelberbsensuppe mit Lauch|55|250 Gelbe Schälerbsen,300 Lauch,250 Rüebli,2t Gemüsebouillon,200 Vollkornbrot|Schälerbsen abspülen und in 1,2 l Wasser nach Packung weich kochen. / Klein geschnittenen Lauch und Rüebli die letzten 20 Minuten mitkochen. / Bouillon einrühren, teilweise pürieren und mit Brot servieren.
Rote Linsen-Tätschli|30|200 Rote Linsen,200 Rüebli,80 Haferflocken fein,2x Eier,200 Naturjoghurt|Linsen abspülen, 12 Minuten weich kochen und gut abtropfen lassen. / Mit fein geraffelten Rüebli, Haferflocken und Eiern vermengen. / Zwölf flache Tätschli in zwei Pfannen je Seite 5 Minuten durchbraten. Mit Joghurt servieren.
Kichererbsensalat mit Feta|15|450 Kichererbsen (gekocht),300 Gurke,300 Tomaten,150 Feta,1x Zitrone,200 Vollkornbrot|Kichererbsen abspülen und abtropfen lassen. / Gurke und Tomaten klein würfeln, mit zerbröseltem Feta und Kichererbsen mischen. / Zitronensaft und etwas Öl untermischen. Dazu Brot servieren.
Chili sin Carne mit Mais|25|500 Kidneybohnen (gekocht),200 Mais,450 Passata,250 Peperoni,220 Basmatireis,1t Paprika mild|Reis nach Packung garen. Peperoni würfeln und mit Paprikapulver andünsten. / Passata, abgespülte Bohnen und abgetropften Mais zugeben und 15 Minuten köcheln. / Einen Teil der Bohnen zerdrücken und das Chili mit Reis servieren.
Weisses Bohnenpüree mit Spinat|20|550 Weisse Bohnen (gekocht),400 Blattspinat,1x Knoblauchzehe,1x Zitrone,250 Vollkornbrot|Bohnen abspülen und mit 100 ml Wasser 6 Minuten erhitzen. Mit etwas Öl und Zitronensaft pürieren. / Knoblauch hacken, kurz anbraten und den Spinat darin zusammenfallen lassen. / Auf dem Püree verteilen und mit geröstetem Brot servieren.
Linsen-Apfel-Salat mit Rüebli|15|500 Linsen (gekocht),250 Äpfel (Gala),300 Rüebli,150 Naturjoghurt,1t Senf,200 Vollkornbrot|Linsen abspülen und abtropfen lassen. / Äpfel und Rüebli fein raffeln. Joghurt und Senf verrühren. / Mit den Linsen mischen und mit Brot servieren.
Kichererbsen-Pita mit Joghurtsauce|20|4x Vollkornpita,450 Kichererbsen (gekocht),300 Gurke,200 Rüebli,200 Naturjoghurt,1t Paprika mild|Kichererbsen abspülen, mit Paprika in Öl 8 Minuten braten und leicht zerdrücken. / Gurke und Rüebli fein raffeln und mit Joghurt mischen. / Pitas erwärmen und mit beidem füllen.
Spinat-Dal mit Kokosmilch|25|220 Rote Linsen,350 Blattspinat,250m Kokosmilch,220 Basmatireis,2t Mildes Curry|Reis nach Packung kochen. Linsen abspülen und Curry in Öl anrösten. / Linsen, Kokosmilch und 500 ml Wasser hinzufügen und 16 Minuten köcheln. / Spinat unterheben, weitere 4 Minuten weich garen und mit Reis anrichten.
Zitronenpoulet mit Kartoffeln|30|400 Pouletbrust,750 Kartoffeln,350 Rüebli,1x Zitrone|Kartoffeln und Rüebli klein würfeln, 14 Minuten kochen und abgiessen. / Poulet in Streifen in Öl vollständig durchbraten. / Gemüse zugeben, 4 Minuten anrösten und mit Zitronensaft beträufeln.
Pouletgeschnetzeltes mit Pilzen|25|400 Pouletbrust,350 Champignons,320 Tagliatelle,150m Halbrahm,1x Zwiebel|Tagliatelle kochen. Poulet in Streifen durchbraten und herausnehmen. / Gehackte Zwiebel und Pilzscheiben im Bratensatz 7 Minuten braten. / Mit Rahm ablöschen, Poulet darin erwärmen und mit den Nudeln servieren.
Maisreis mit Poulet|25|400 Pouletbrust,250 Basmatireis,200 Mais,300 Rüebli,1t Paprika mild|Reis nach Packung kochen. Rüebli fein raffeln. / Poulet würfeln und mit Paprika in Öl durchbraten. / Mais und Rüebli mit etwas Wasser 6 Minuten mitdünsten. Reis untermischen.
Pouletspiessli mit Couscous|30|400 Pouletbrust,250 Vollkorncouscous,300 Zucchetti,200 Peperoni,200 Naturjoghurt|Poulet und Gemüse klein schneiden und auf kurze Spiesse stecken. / In Öl unter häufigem Wenden 12–15 Minuten vollständig durchbraten. / Couscous nach Packung quellen lassen. Alles mit Joghurt servieren, für Kinder die Stücke vom Spiess nehmen.
Pouletnudeln mit Rüeblibändern|20|350 Pouletbrust,300 Eiernudeln,400 Rüebli,150 Erbsen (TK),2t Sojasauce|Nudeln kochen, Erbsen die letzten 5 Minuten mitgaren. / Pouletstreifen in Öl vollständig durchbraten. Rüebli mit dem Sparschäler in Bänder schneiden. / Bänder mit 60 ml Wasser 5 Minuten mitdünsten. Nudeln und Erbsen zugeben und mit Sojasauce abschmecken.
Kartoffel-Poulet-Eintopf|30|350 Pouletbrust,650 Kartoffeln,250 Lauch,250 Rüebli,2t Gemüsebouillon|Gemüse und Kartoffeln klein schneiden. Mit Bouillon in 1 l Wasser 10 Minuten köcheln. / Poulet klein würfeln, zugeben und weitere 12 Minuten vollständig durchgaren. / Einige Kartoffeln zerdrücken und zum Binden einrühren.
Pouletspätzli mit Broccoli|20|350 Pouletbrust,600 Spätzli (frisch),450 Broccoli,100m Halbrahm|Broccoliröschen 7 Minuten weich kochen und abgiessen. / Poulet in dünnen Streifen in Öl durchbraten. Spätzli nach Packung mitbraten. / Broccoli und Rahm zugeben und 3 Minuten köcheln.
Kräuterpenne mit Poulet|25|350 Pouletbrust,320 Vollkornpenne,200 Erbsen (TK),200 Zucchetti,25 Basilikum,80 Frischkäse|Penne kochen und Erbsen 5 Minuten mitgaren. Etwas Kochwasser aufheben. / Pouletwürfel in Öl durchbraten, Zucchetti raffeln und 5 Minuten mitgaren. / Basilikum, Frischkäse und Kochwasser pürieren und mit allem vermengen.
Poulet-Tacos mit Paprika|25|400 Pouletbrust,6x Vollkorntortillas,300 Peperoni,150 Mais,200 Naturjoghurt,1t Paprika mild|Pouletstreifen mit Paprikapulver in Öl vollständig durchbraten. / Peperoni fein schneiden, mit Mais zugeben und 7 Minuten weich dünsten. / Tortillas erwärmen, füllen und Joghurt darübergeben.
Poulet vom Blech mit Kürbis|40|450 Pouletbrust,500 Kürbis (gewürfelt),600 Kartoffeln,1t Paprika mild|Ofen auf 210 °C vorheizen. Kartoffeln klein würfeln und mit Kürbis und Öl 12 Minuten vorbacken. / Poulet in mundgerechten Stücken mit Paprika und Öl mischen und auf dem Blech verteilen. / Weitere 20 Minuten backen, bis das Poulet vollständig gar ist.
Forelle mit Petersilienkartoffeln|30|450 Forellenfilet,750 Kartoffeln,350 Rüebli,20 Petersilie,1x Zitrone|Kartoffeln und Rüebli würfeln und 16 Minuten weich kochen. / Forelle entgräten und in Öl auf beiden Seiten durchbraten. / Petersilie hacken und mit etwas Öl unter das abgetropfte Gemüse mischen. Fisch mit Zitronensaft beträufeln.
Ofenkabeljau auf Lauch|30|450 Kabeljaufilet,400 Lauch,250 Basmatireis,150m Halbrahm|Ofen auf 200 °C vorheizen und Reis kochen. / Lauch in feinen Ringen 5 Minuten dünsten und mit Rahm in eine Form geben. / Entgrätete Fischstücke darauflegen und 15–20 Minuten vollständig durchgaren. Reis dazu reichen.
Knusperfisch mit Rüeblisalat|30|450 Kabeljaufilet,1x Eier,80 Paniermehl,400 Rüebli,200 Naturjoghurt,250 Vollkornbrot|Entgräteten Fisch in Streifen schneiden. Erst in verquirltem Ei, dann in Paniermehl wenden. / In Öl je Seite etwa 4 Minuten goldbraun und vollständig durchbraten. / Rüebli fein raffeln, mit Joghurt mischen und zum Fisch mit Brot servieren.
Lachsrisotto mit Erbsen|30|300 Risottoreis,350 Lachsfilet,300 Erbsen (TK),2t Gemüsebouillon,1x Zitrone|Reis in Öl andünsten. Bouillon in 1 l heissem Wasser lösen und nach und nach einrühren. / Nach 12 Minuten Erbsen und entgrätete Lachswürfel zugeben. / Weitere 10 Minuten unter vorsichtigem Rühren garen, bis der Fisch durch ist. Mit Zitrone abrunden.
Farfalle mit Thon und Mais|20|320 Farfalle,250 Thon im Wasser,150 Mais,300 Tomaten,1x Zitrone|Farfalle kochen und abgiessen. / Tomaten klein würfeln. Thon und Mais abtropfen lassen und mit Tomaten vermischen. / Mit Zitronensaft und etwas Öl unter die Pasta heben.
Forellen-Wraps mit Gurke|20|400 Forellenfilet,6x Vollkorntortillas,300 Gurke,150 Frischkäse,15 Dill|Forellenfilets entgräten und in Öl vollständig durchbraten, dann zerpflücken. / Dill hacken, mit Frischkäse mischen und auf warme Tortillas streichen. / Gurke fein hobeln, mit Fisch darauf verteilen und einrollen.
Couscous mit Kabeljau und Broccoli|25|400 Kabeljaufilet,450 Broccoli,250 Vollkorncouscous,1x Zitrone|Kleine Broccoliröschen mit 150 ml Wasser 5 Minuten dünsten. / Entgräteten Fisch in Stücken darauflegen und zugedeckt etwa 10 Minuten vollständig durchgaren. / Couscous nach Packung quellen lassen und mit Gemüse, Fisch und Zitronensaft servieren.
Lachs-Kartoffel-Tätschli|30|350 Lachsfilet,600 Kartoffeln (gekocht),2x Eier,60 Paniermehl,250 Gurke,200 Naturjoghurt|Entgräteten Lachs in kleinen Stücken durchbraten und zerpflücken. Kartoffeln zerdrücken. / Mit Fisch, Eiern und Paniermehl mischen. Flache Tätschli formen und in zwei Pfannen pro Seite 5 Minuten durchbraten. / Gurke fein raffeln und mit Joghurt als Dip dazu reichen.
Polenta mit Spinat und Fisch|20|250 Schnellkochpolenta,400 Kabeljaufilet,400 Blattspinat,100 Frischkäse|Polenta nach Packung mit Wasser garen und Frischkäse einrühren. / Entgräteten Kabeljau würfeln und in Öl vollständig durchbraten. / Spinat zum Fisch geben, zusammenfallen lassen und auf der Polenta anrichten.
Lachsreis mit Rüebli und Ei|25|250 Basmatireis,350 Lachsfilet,300 Rüebli,150 Erbsen (TK),2x Eier|Reis kochen. Erbsen in den letzten 5 Minuten mitgaren. / Entgräteten Lachs würfeln und durchbraten. Rüebli raffeln und 5 Minuten mitdünsten. / Eier verquirlen und in der Pfanne vollständig stocken lassen. Erbsenreis untermischen.
Ghackets mit Hörnli und Apfelmus|25|350 Rindshackfleisch,320 Hörnli,250 Rüebli,1x Zwiebel,200 Passata,250 Apfelmus|Hörnli nach Packung kochen. Zwiebel hacken und Rüebli fein raffeln. / Fleisch mit Zwiebel krümelig durchbraten. Rüebli und Passata einrühren und 12 Minuten köcheln. / Mit Hörnli anrichten und Apfelmus dazu reichen.
Bündner Gerstensuppe mit Rind|55|180 Rollgerste,250 Rindsgeschnetzeltes,250 Lauch,250 Rüebli,250 Kartoffeln,2t Gemüsebouillon,100m Halbrahm|Fleisch klein schneiden, in Öl kräftig anbraten. Gerste und Bouillon mit 1,4 l Wasser zugeben. / 20 Minuten köcheln. Gemüse und Kartoffeln klein würfeln und 25 Minuten mitkochen, bis alles gar ist. / Halbrahm einrühren und bei Bedarf Wasser ergänzen.
Rindsklöpsli mit Tomatenpolenta|30|400 Rindshackfleisch,40 Paniermehl,1x Eier,450 Passata,250 Schnellkochpolenta,200 Rüebli|Hackfleisch mit Ei und Paniermehl verkneten, kleine Klösse formen und rundum anbraten. / Geraffelte Rüebli und Passata zugeben und zugedeckt etwa 15 Minuten vollständig durchgaren. / Polenta nach Packung zubereiten und die Klösschen mit Sauce darauf anrichten.
Mildes Kartoffelgulasch|35|350 Rindsgeschnetzeltes,750 Kartoffeln,300 Peperoni,1x Zwiebel,300 Passata,1t Paprika mild|Rindfleisch kurz anbraten und beiseitestellen. Zwiebel, Kartoffeln und Peperoni würfeln. / Gemüse und Kartoffeln mit Paprika, Passata und 300 ml Wasser 20 Minuten weich köcheln. / Fleisch wieder zugeben und vollständig durchgaren.
Rindfleisch-Reis-Pfanne|25|350 Rindsgeschnetzeltes,250 Basmatireis,300 Peperoni,200 Rüebli,2t Sojasauce|Reis kochen. Fleisch in Öl rundum anbraten und herausnehmen. / Peperoni und Rüebli in feinen Streifen 8 Minuten dünsten. / Fleisch und Reis zugeben, vollständig durchgaren und mit Sojasauce abschmecken.
Hacktätschli mit Kartoffelstock|30|400 Rindshackfleisch,1x Eier,40 Paniermehl,800 Kartoffeln,150m Milch,300 Erbsen (TK)|Kartoffeln klein würfeln und 15 Minuten weich kochen. / Hackfleisch mit Ei und Paniermehl verkneten. Acht flache Tätschli formen und pro Seite 6 Minuten vollständig durchbraten. / Erbsen separat nach Packung garen. Kartoffeln abgiessen, mit warmer Milch zerdrücken und mit Erbsen und Tätschli servieren.
Kabis-Hackfleisch-Gratin|40|350 Rindshackfleisch,500 Spitzkohl,600 Kartoffeln (gekocht),150m Halbrahm,80 Reibkäse|Ofen auf 200 °C vorheizen. Fleisch krümelig durchbraten. / Spitzkohl fein schneiden und 8 Minuten mitdünsten. Mit Kartoffelscheiben und Rahm in eine Form geben. / Käse darüberstreuen und 20 Minuten goldbraun backen.
Rindswraps mit Rüebli und Bohnen|25|300 Rindshackfleisch,6x Vollkorntortillas,200 Kidneybohnen (gekocht),300 Rüebli,200 Naturjoghurt,1t Paprika mild|Hackfleisch mit Paprika krümelig durchbraten. / Rüebli raffeln und mit abgespülten Bohnen 8 Minuten mitdünsten. Bohnen etwas zerdrücken. / Warme Tortillas mit Joghurt bestreichen, füllen und einrollen.
`
  .trim()
  .split("\n")
  .map((line, id) => {
    const [title, min, ingredients, steps] = line.split("|");
    const items = ingredients.split(",").map((s) => {
      const [, q, u, name] = s.match(/^(\d+)([mxtep]?) (.+)$/);
      return {
        name,
        q: +q,
        unit: { m: "ml", t: "TL", x: "Stk.", e: "EL", p: "Prise" }[u] || "g",
      };
    });
    const type = /Poulet|Rind/.test(ingredients)
      ? "Fleisch"
      : /Lachs|Kabeljau|Forelle|Thon/.test(ingredients)
        ? "Fisch"
        : "Vegetarisch";
    return { id, title, min: +min, type, items, steps: steps.split(" / ") };
  });

// Keep existing IDs and saved plans stable. Calendar months follow Thursday.
function weekDefaults(mondayNumber, ratings = {}) {
  const cycle =
    ((((mondayNumber - Date.UTC(2026, 11, 21) / 86400000) / 7) % 5) + 5) % 5;
  const month = new Date((mondayNumber + 3) * 86400000).getUTCMonth() + 1;
  const ids = Array.from({ length: 7 }, (_, i) => 8 * cycle + i);
  if (cycle === 1 && available("Fenchel", month)) ids[6] = 40;
  if (cycle === 3 && available("Kürbis (gewürfelt)", month)) ids[5] = 41;
  if (cycle === 2) ids[6] = 42;
  if (ids.some((id) => ratings[id] === 5)) {
    const list = seasonalRecipes(month);
    for (const [i, id] of ids.entries()) {
      if (ratings[id] !== 5) continue;
      const pool = list.filter(
        (r) =>
          r.id >= 43 &&
          ratings[r.id] !== 5 &&
          !ids.includes(r.id) &&
          (i >= 5 || r.min <= 30),
      );
      const score = (r) =>
        Number(r.type === list[id].type) * 10 +
        r.items.filter((x) => available(x.name, month)).length -
        ((r.id + cycle * 11) % 57) / 57;
      const best = pool.sort((a, b) => score(b) - score(a))[0];
      if (best) ids[i] = best.id;
    }
  }
  return ids;
}

// Fifteen bases and ten fillings. The order also fixes IDs and image coordinates.
const bases = [
  [
    "Penne",
    320,
    "Vollkornpenne",
    15,
    5,
    "Penne nach Packungsangabe bissfest kochen und etwas Kochwasser auffangen.",
    "Penne und zwei Löffel Kochwasser in der Pfanne mit der Sauce schwenken.",
  ],
  [
    "Couscous",
    270,
    "Vollkorncouscous",
    10,
    4,
    "Couscous mit der gleichen Menge kochendem Wasser nach Gewicht übergiessen und zugedeckt quellen lassen.",
    "Mit der Gabel auflockern und das Gemüse unterheben.",
  ],
  [
    "Kartoffelrösti",
    850,
    "Kartoffeln (gekocht)",
    25,
    15,
    "Gekochte Kartoffeln grob reiben. In wenig Öl flach drücken und von beiden Seiten je 8 Minuten knusprig braten.",
    "Rösti vierteln und die Gemüsepfanne darauf verteilen.",
  ],
  [
    "Reis",
    270,
    "Basmatireis",
    20,
    4,
    "Reis spülen und nach Packungsangabe zugedeckt ausquellen lassen.",
    "Reis auf Schalen verteilen und die Pfannenmischung darübergeben.",
  ],
  [
    "Gnocchi",
    650,
    "Gnocchi",
    12,
    7,
    "Gnocchi nach Packungsangabe garen, abtropfen lassen und in wenig Öl anrösten.",
    "Die Gnocchi vorsichtig unter die fertige Mischung heben.",
  ],
  [
    "Polenta",
    240,
    "Schnellkochpolenta",
    12,
    7,
    "Polenta nach Packungsangabe in siedendes Wasser einrieseln lassen und unter Rühren cremig garen.",
    "Bei Bedarf mit Wasser geschmeidig rühren und die Mischung auf der Polenta servieren.",
  ],
  [
    "Bulgur",
    280,
    "Bulgur",
    20,
    4,
    "Bulgur mit der doppelten Menge Wasser aufkochen und zugedeckt weich quellen lassen.",
    "Bulgur auflockern und mit dem Pfanneninhalt mischen.",
  ],
  [
    "Wraps",
    6,
    "Vollkorntortillas",
    10,
    7,
    "Tortillas kurz in einer trockenen Pfanne erwärmen und unter einem Tuch weich halten.",
    "Füllung etwas ausdampfen lassen, mittig verteilen, Ränder einschlagen und aufrollen.",
  ],
  [
    "Spätzli",
    650,
    "Spätzli (frisch)",
    12,
    7,
    "Spätzli in einer grossen Pfanne in wenig Öl goldbraun braten.",
    "Die Spätzli unterheben und nochmals kurz erhitzen.",
  ],
  [
    "Süsskartoffelstampf",
    900,
    "Süsskartoffeln",
    25,
    12,
    "Süsskartoffeln schälen, klein würfeln und in Wasser etwa 15 Minuten weich kochen.",
    "Abgiessen, mit etwas Kochwasser stampfen und mit dem Gemüse anrichten.",
  ],
  [
    "Pita",
    6,
    "Vollkornpita",
    10,
    5,
    "Pitabrote leicht befeuchten und nach Packungsangabe erwärmen.",
    "Brote aufschneiden und mit der leicht abgekühlten Mischung füllen.",
  ],
  [
    "Orzo",
    320,
    "Orzo",
    15,
    5,
    "Orzo in reichlich Wasser garen, abgiessen und etwas Kochwasser zurückbehalten.",
    "Orzo mit der Pfannenmischung und etwas Kochwasser cremig rühren.",
  ],
  [
    "Hirse",
    270,
    "Hirse",
    25,
    5,
    "Hirse heiss abspülen und nach Packungsangabe in Wasser weich garen.",
    "Die Hirse mit der Gabel lockern und mit der Gemüsepfanne anrichten.",
  ],
  [
    "Buchweizen",
    270,
    "Buchweizen",
    25,
    5,
    "Buchweizen kurz trocken anrösten, mit doppelter Menge Wasser ablöschen und weich garen.",
    "Körner auflockern und die Mischung darauf anrichten.",
  ],
  [
    "Hörnli",
    320,
    "Vollkornhörnli",
    15,
    5,
    "Hörnli bissfest kochen und abgiessen.",
    "Hörnli direkt in die Pfanne geben und alles kurz durchschwenken.",
  ],
];
const fillings = [
  [
    "Broccoli und Feta",
    15,
    10,
    [
      [450, "Broccoli"],
      [150, "Feta"],
      [120, "Naturejoghurt"],
    ],
    "Broccoli in kleine Röschen teilen, weich dämpfen und grob zerdrücken. Vom Herd nehmen und mit Joghurt und zerbröseltem Feta mischen.",
  ],
  [
    "Linsen und Rüebli",
    20,
    11,
    [
      [380, "Linsen (gekocht)"],
      [400, "Rüebli"],
      [1, "Zwiebel", "Stk."],
      [2, "Tomatenpüree", "EL"],
    ],
    "Zwiebel fein würfeln, Rüebli raspeln und beides andünsten. Tomatenpüree, Linsen und einen Schuss Wasser dazugeben und weich schmoren.",
  ],
  [
    "Poulet und Erbsen",
    20,
    14,
    [
      [400, "Pouletbrust"],
      [350, "Erbsen (TK)"],
      [120, "Halbrahm", "ml"],
    ],
    "Poulet klein schneiden und separat rundum anbraten. Erbsen und Halbrahm dazugeben und köcheln lassen, bis das Poulet vollständig durchgegart ist.",
  ],
  [
    "Lachs und Spinat",
    20,
    12,
    [
      [400, "Lachsfilet"],
      [400, "Blattspinat"],
      [100, "Frischkäse"],
    ],
    "Spinat waschen und zusammenfallen lassen. Lachs auf Gräten prüfen, würfeln und zugedeckt vollständig durchgaren. Mit Frischkäse verrühren.",
  ],
  [
    "Kürbis und Kichererbsen",
    20,
    12,
    [
      [500, "Kürbis (gewürfelt)"],
      [360, "Kichererbsen (gekocht)"],
      [1, "Mildes Currypulver", "TL"],
    ],
    "Kürbis klein würfeln, mit mildem Curry andünsten und mit etwas Wasser weich schmoren. Kichererbsen zugeben, erhitzen und leicht zerdrücken.",
  ],
  [
    "Tomaten und Mozzarella",
    12,
    9,
    [
      [480, "Tomaten"],
      [220, "Mozzarella"],
      [10, "Basilikum"],
    ],
    "Tomaten klein würfeln und in der Pfanne einkochen. Vom Herd ziehen und mit gewürfeltem Mozzarella und fein geschnittenem Basilikum mischen.",
  ],
  [
    "Rind und Zucchetti",
    20,
    14,
    [
      [360, "Rindshackfleisch"],
      [450, "Zucchetti"],
      [200, "Passata"],
    ],
    "Hackfleisch krümelig durchbraten. Zucchetti klein würfeln und mitbraten. Passata angiessen und die Sauce sämig einkochen.",
  ],
  [
    "Champignons und Ei",
    15,
    12,
    [
      [400, "Champignons"],
      [6, "Eier", "Stk."],
      [10, "Schnittlauch"],
    ],
    "Champignons putzen, fein schneiden und gut durchbraten. Eier verquirlen und unter Rühren vollständig stocken lassen. Schnittlauch fein schneiden und darüberstreuen.",
  ],
  [
    "Apfel, Lauch und Bohnen",
    20,
    12,
    [
      [300, "Lauch"],
      [200, "Äpfel"],
      [380, "Weisse Bohnen (gekocht)"],
      [100, "Crème fraîche"],
    ],
    "Lauch gründlich waschen und fein schneiden. Mit geriebenem Apfel weich dünsten. Bohnen abspülen, erhitzen und mit Crème fraîche leicht zerdrücken.",
  ],
  [
    "Forelle und Randen",
    20,
    12,
    [
      [380, "Forellenfilet"],
      [400, "Randen (gekocht)"],
      [120, "Naturejoghurt"],
      [8, "Dill"],
    ],
    "Forelle sorgfältig entgräten und vollständig durchbraten. Randen klein würfeln und erwärmen. Fisch zerpflücken und mit Randen, Joghurt und gehacktem Dill mischen.",
  ],
];
for (const [
  b,
  [base, q, name, duration, work, first, last],
] of bases.entries()) {
  for (const [
    f,
    [flavour, time, prep, ingredients, middle],
  ] of fillings.entries()) {
    const type = [2, 6].includes(f)
      ? "Fleisch"
      : [3, 9].includes(f)
        ? "Fisch"
        : "Vegetarisch";
    const active = work + prep;
    baseRecipes.push({
      id: baseRecipes.length,
      title: base + " mit " + flavour,
      active,
      min: Math.max(duration + 5, time + 5, active + 3),
      type,
      items: [
        { q, name, unit: [7, 10].includes(b) ? "Stk." : "g" },
        ...ingredients.map(([q, name, unit = "g"]) => ({ q, name, unit })),
      ],
      steps: [first, middle, last],
      variation: true,
    });
  }
}

;
// Swissmilk Saisonkalender 2025, including stored Swiss produce.
// Months are inclusive. A reversed range wraps across New Year.
const windowsCH = {
  Rüebli: [1, 12],
  Kartoffeln: [1, 12],
  Zwiebel: [1, 12],
  Lauch: [1, 12],
  "Randen (gekocht)": [1, 12],
  "Äpfel (Gala)": [8, 6],
  "Kürbis (gewürfelt)": [8, 2],
  Pastinaken: [7, 3],
  Kohlrabi: [4, 11],
  Broccoli: [5, 11],
  Blumenkohl: [5, 11],
  Fenchel: [5, 11],
  Blattspinat: [3, 11],
  "Grüne Spargeln": [4, 6],
  Gurke: [4, 9],
  Tomaten: [4, 11],
  Zucchetti: [5, 10],
  Peperoni: [6, 10],
  Spitzkohl: [6, 2],
};
function available(name, m) {
  const w = windowsCH[name];
  if (!w) return false;
  const [a, b] = w;
  return a <= b ? m >= a && m <= b : m >= a || m <= b;
}
let recipes = baseRecipes,
  monthCH;
const monthName = (m) =>
  new Date(Date.UTC(2026, m - 1, 15)).toLocaleString("de-CH", {
    month: "long",
    timeZone: "UTC",
  });
const mark = (name) =>
  available(name, monthCH)
    ? '<span class="swiss" title="In der Schweiz saisonal erhältlich" aria-label="Schweizer Saison">CH</span>'
    : "";
function seasonalRecipes(m) {
  const spring = m >= 4 && m <= 6,
    pumpkin = available("Kürbis (gewürfelt)", m);
  const dishes = structuredClone(baseRecipes);
  function change(id, from, to, title, steps = {}, amount) {
    const r = dishes[id],
      item = r.items.find((x) => x.name === from);
    if (!item) throw Error(from + " fehlt in " + id);
    item.name = to;
    if (amount) item.q = amount;
    if (title) r.title = title;
    Object.assign(r.steps, steps);
  }
  const beet = "Randen (gekocht)",
    apple = "Äpfel (Gala)",
    squash = "Kürbis (gewürfelt)",
    asparagus = "Grüne Spargeln";
  if (!available("Broccoli", m)) {
    const veg = m === 4 ? "Kohlrabi" : m === 3 ? "Pastinaken" : squash;
    const root = veg === squash ? "Kürbis" : veg;
    change(1, "Broccoli", veg, "Poulet mit " + root + " und Reis", {
      0:
        "Reis nach Packung garen. " +
        root +
        " in kleine Würfel und Rüebli in dünne Scheiben schneiden.",
    });
    change(13, "Broccoli", "Lauch", "Udon mit Lauch und Tofu", {
      1: "Lauch längs aufschneiden, waschen und in feine Streifen schneiden. Mit dünnen Rüeblistreifen und 100 ml Wasser zugedeckt 7 Minuten dünsten.",
    });
    change(15, "Broccoli", veg, "Penne mit " + root + " und weissen Bohnen", {
      0:
        "Penne nach Packung kochen. " +
        root +
        " in 1 cm kleinen Würfeln die letzten 9 Minuten mitgaren.",
      2: "Penne und Gemüse abgiessen und mit der Bohnencreme erhitzen.",
    });
    change(21, "Blumenkohl", veg, "Kichererbsen-Curry mit " + root, {
      0:
        "Reis nach Packung kochen. " +
        root +
        " klein würfeln und Rüebli fein schneiden.",
    });
    change(26, "Blumenkohl", veg, root + "-Makkaroni", {
      0: root + " klein würfeln, 12 Minuten weich kochen und abgiessen.",
      2:
        root +
        " mit Milch pürieren, Käse darin schmelzen und mit den Erbsen-Makkaroni mischen.",
    });
    change(
      32,
      "Broccoli",
      "Lauch",
      "Lauch-Kartoffel-Pfanne",
      {
        0: "Kartoffeln klein würfeln und 12 Minuten kochen. Lauch gut waschen und in feinen Ringen die letzten 6 Minuten mitgaren.",
      },
      350,
    );
  }
  if (!available("Blattspinat", m)) {
    change(6, "Blattspinat", "Champignons", "Pilzgnocchi mit Ricotta");
    dishes[6].min = 20;
    for (const id of [2, 19, 22, 24]) {
      const r = dishes[id];
      change(id, "Blattspinat", "Lauch", r.title.replace("Spinat", "Lauch"));
      r.min = Math.min(30, r.min + 5);
      r.steps = r.steps.map((s) =>
        s
          .replace("Spinat", "Fein geschnittenen Lauch")
          .replace("zusammenfallen lassen", "6 Minuten weich dünsten")
          .replace(
            "Fein geschnittenen Lauch in einer Pfanne dünsten",
            "Fein geschnittenen Lauch in einer Pfanne 6 Minuten weich dünsten",
          )
          .replace("Mit Spinat", "Mit Lauch"),
      );
    }
  }
  if (!available("Tomaten", m)) {
    change(2, "Tomaten", beet, null, {
      2: "Eier mit Käse verquirlen und darübergiessen. Zugedeckt 12–15 Minuten vollständig stocken lassen. Mit fein geschnittenen gekochten Randen servieren.",
    });
    change(4, "Tomaten", apple, "Quesadillas mit Apfel-Joghurt", {
      2: "In Dreiecke schneiden. Äpfel fein raffeln und mit Joghurt als Dip dazu reichen.",
    });
    change(6, "Tomaten", "Passata", null, {
      1:
        "Passata in einer Pfanne erwärmen. " +
        (m === 3
          ? "Spinat darin zusammenfallen lassen."
          : "Champignons in dünnen Scheiben darin 8 Minuten garen."),
    });
    change(8, "Tomaten", "Champignons", "Pita-Pizza mit Pilzen", {
      1: "Pitas mit Passata bestreichen. Mit geraffeltem Gemüse, fein geschnittenen Champignons, Mozzarella und Oregano belegen.",
    });
    change(24, "Tomaten", beet, null, {
      2: "Mit der Gemüsecreme füllen, aufrollen und mit gewürfelten gekochten Randen servieren.",
    });
    change(30, "Tomaten", "Lauch", "Gnocchi mit Lauch und Mozzarella", {
      0: "Gnocchi nach Packung garen. Lauch waschen und in feine Ringe schneiden.",
      1: "Lauch kurz in Öl andünsten. Oregano und Passata dazugeben und 7 Minuten köcheln.",
    });
    change(38, "Tomaten", beet, null, {
      1: "Äpfel fein raffeln und gekochte Randen klein würfeln. Pitas erwärmen und aufschneiden.",
    });
  }
  if (!available("Gurke", m)) {
    change(14, "Gurke", beet, "Kartoffelsalat mit Ei und Randen", {
      2: "Gekochte Randen würfeln. Joghurt mit Zitronensaft und gehacktem Schnittlauch mischen. Alles lauwarm vermengen.",
    });
    change(17, "Gurke", apple, null, {
      2: "Tortillas erwärmen, mit Joghurt bestreichen und mit fein geraffeltem Apfel und Pouletgemüse einrollen.",
    });
    change(
      35,
      "Gurke",
      apple,
      "Lachs mit Apfel-Kartoffel-Salat",
      {
        1: "Entgräteten Lachs in kleinen Stücken in Öl vollständig durchbraten. Äpfel fein raffeln.",
        2: "Joghurt mit gehacktem Dill und Zitronensaft mischen. Kartoffeln abgiessen, mit Apfel und Dressing vermengen und Lachs darauf anrichten.",
      },
      250,
    );
    change(
      38,
      "Gurke",
      apple,
      null,
      available("Tomaten", m)
        ? {
            1: "Äpfel raffeln und Tomaten fein würfeln. Pitas erwärmen und aufschneiden.",
          }
        : {},
    );
  }
  if (!available("Zucchetti", m)) {
    const veg = m === 4 ? "Kohlrabi" : "Pastinaken";
    change(3, "Zucchetti", veg, null, {
      1:
        veg +
        " fein raffeln und in Öl andünsten. Entgräteten Lachs würfeln und 7–9 Minuten mitbraten, bis der Fisch durch ist.",
    });
    change(8, "Zucchetti", "Rüebli", "Pita-Pizza mit Gemüse", {
      0: "Ofen auf 220 °C Ober- und Unterhitze vorheizen. Rüebli fein raffeln.",
      ...(available("Tomaten", m)
        ? {
            1: "Pitas mit Passata bestreichen. Mit Rüebli, dünnen Tomatenscheiben, Mozzarella und Oregano belegen.",
          }
        : {}),
    });
    change(9, "Zucchetti", veg, "Poulet-Spaghetti mit " + veg, {
      1:
        "Poulet in feinen Streifen in Öl durchbraten. " +
        veg +
        " fein raffeln und 6 Minuten mitdünsten.",
    });
    change(20, "Zucchetti", "Kartoffeln", "Kartoffel-Rüebli-Tätschli", {
      0: "Kartoffeln und Rüebli sehr fein raffeln und gut ausdrücken.",
      2: "Flach drücken und in zwei geölten Pfannen je Seite 6–7 Minuten vollständig durchbraten. Mit Schnittlauchjoghurt servieren.",
    });
    change(25, "Zucchetti", veg, null);
    change(29, "Zucchetti", veg, veg + "-Suppe mit Croûtons", {
      0:
        "Kartoffeln und " +
        veg +
        " klein würfeln. Mit Bouillon in 700 ml Wasser 15 Minuten weich kochen.",
    });
    change(34, "Zucchetti", "Lauch", null, {
      0: "Rüebli klein würfeln und Lauch in schmale Ringe schneiden. In Öl andünsten.",
    });
    change(37, "Zucchetti", veg, null);
  }
  if (!available("Peperoni", m)) {
    for (const id of [11, 17, 18, 23, 25, 36]) {
      const r = dishes[id],
        veg =
          id === 11 || id === 23
            ? "Lauch"
            : id === 36 && pumpkin
              ? "Kürbis"
              : "Rüebli";
      change(
        id,
        "Peperoni",
        veg === "Kürbis" ? squash : veg,
        r.title.replace("Peperoni", veg),
      );
      r.steps = r.steps.map((s) =>
        s
          .replaceAll("Peperoni", veg)
          .replace("schmale Streifen", "sehr feine Streifen")
          .replace(
            "klein würfeln und in Öl 6 Minuten dünsten",
            "fein raffeln und in Öl 7 Minuten dünsten",
          ),
      );
      if (veg === "Kürbis")
        r.steps[1] =
          "Kürbis in kleinen Würfeln mit etwas Wasser 10 Minuten weich dünsten. Passata und abgespülte Bohnen 5 Minuten mitköcheln.";
    }
  }
  if (m >= 9 && m <= 11) {
    change(10, "Süsskartoffeln", squash, "Kürbis-Linsen-Suppe", {
      0: "Rüebli schälen, klein würfeln und mit Kürbis und Curry in Öl andünsten.",
    });
  }
  if (!pumpkin) {
    const veg = spring ? asparagus : m === 7 ? "Zucchetti" : "Pastinaken";
    change(16, squash, veg, (spring ? "Spargel" : veg) + "-Couscous mit Feta", {
      0: spring
        ? "Holzige Enden entfernen. Grüne Spargeln in kurzen Stücken mit wenig Wasser und Öl 7–9 Minuten weich dünsten."
        : veg +
          " klein würfeln und mit Öl und etwas Wasser 10 Minuten weich dünsten.",
      1: "Couscous nach Packung quellen lassen. Abgespülte Kichererbsen mit dem Gemüse erwärmen.",
    });
  }
  if (spring)
    change(12, "Zucchetti", asparagus, "Spargelrisotto mit Erbsen", {
      1: "Holzige Enden der Spargeln entfernen und Stangen klein schneiden. Reis unter Rühren nach und nach mit Bouillon aufgiessen. Nach 12 Minuten Erbsen und Spargelstücke zugeben.",
    });
  else if (m >= 9 && m <= 11)
    change(12, "Zucchetti", squash, "Kürbisrisotto mit Erbsen", {
      1: "Kürbis fein würfeln und mit dem Reis anschwitzen. Unter Rühren nach und nach Bouillon zugeben. Nach 12 Minuten Erbsen einrühren.",
    });
  else if (!available("Zucchetti", m))
    change(12, "Zucchetti", "Lauch", "Lauchrisotto mit Erbsen", {
      1: "Lauch in feinen Ringen zum Reis geben. Bouillon nach und nach unter Rühren zugiessen. Nach 12 Minuten Erbsen einrühren.",
    });
  if (!available("Spitzkohl", m))
    change(
      27,
      "Rotkohl",
      m === 3 ? "Pastinaken" : "Kohlrabi",
      "Fisch-Tacos mit Gemüse",
      {
        0: "Beide Gemüsesorten schälen, fein raffeln und in Öl mit wenig Wasser 8 Minuten weich dünsten.",
      },
    );
  else
    change(27, "Rotkohl", "Spitzkohl", "Fisch-Tacos mit Spitzkohl", {
      0: "Spitzkohl sehr fein hobeln, Rüebli raffeln. Beides in Öl mit etwas Wasser 8 Minuten weich dünsten.",
    });

  // Warm-weather alternatives for recurring family favourites.
  if (m >= 6 && m <= 8) {
    change(5, "Rüebli", "Gurke", "Sommer-Couscous mit Gurke und Kichererbsen", {
      1: "Gurke fein würfeln. Kichererbsen abspülen, leicht zerdrücken und mit der Gurke zum lauwarmen Couscous geben.",
      2: "Joghurt mit Zitronensaft verrühren und als Dressing unterheben.",
    });
    change(10, "Süsskartoffeln", "Tomaten", "Tomaten-Linsen-Suppe", {
      0: "Rüebli fein raffeln und mit Curry in Öl andünsten. Tomaten klein schneiden und zugeben.",
      1: "Gewaschene Linsen und 600 ml Wasser zugeben und 20 Minuten weich kochen.",
    });
    change(33, "Erbsen (TK)", "Tomaten", "Poulet-Orzo mit Sommertomaten", {
      1: "Rüebli raffeln und mit Orzo und 650 ml Wasser aufkochen. Nach Packungszeit unter Rühren garen. Die letzten 5 Minuten fein gewürfelte Tomaten zugeben.",
    });
  }
  if (!available("Kürbis (gewürfelt)", m)) {
    change(41, squash, "Kürbis (TK, gewürfelt)", null, {
      0: "Zwiebel hacken, Kartoffeln und Rüebli schälen und in kleine Würfel schneiden. Die Zwiebel in Rapsöl glasig dünsten. Kartoffeln und Rüebli 2 Minuten mitdünsten und tiefgekühlten Kürbis zugeben.",
    });
  }
  if (!available("Blattspinat", m)) {
    change(42, "Blattspinat", "Blattspinat (TK)", null, {
      0: "Ofen auf 200 °C Ober- und Unterhitze vorheizen. Zwiebel fein hacken und in Öl andünsten. Tiefgekühlten Spinat dazugeben und nach Packungsangabe vollständig erhitzen. Abtropfen lassen und gut ausdrücken.",
    });
    dishes[42].min = 55;
  }
  return dishes;
}

function seasonInfo(ids) {
  const options = [
    ...new Set(ids.flatMap((i) => recipes[i].items.map((x) => x.name))),
  ].filter((n) => available(n, monthCH));
  const names = options
    .sort(
      (a, b) =>
        windowsCH[a][1] - windowsCH[a][0] - (windowsCH[b][1] - windowsCH[b][0]),
    )
    .slice(0, 4)
    .map((n) => n.split(" (")[0]);
  return `<details class="season"><summary>${icon("leaf")}<span>Schweizer Saison im ${monthName(monthCH)}</span>${icon("down")}</summary><p><b>${names.join(", ")}</b></p><p>CH markiert Zutaten, die in diesem Monat in der Schweiz Saison haben, einschliesslich Lagerware. Achte beim Einkauf zusätzlich auf die Herkunft aus deiner Region. Für die ganze Woche zählt der Donnerstag. Die Fotos zeigen die Grundrezepte.</p><a href="https://api.swissmilk.ch/wp-content/uploads/2025/03/DE_SM_Saisonkalender2025_Final.pdf" target="_blank" rel="noopener noreferrer">Saisonkalender von Swissmilk (PDF)</a></details>`;
}

;
// Shared preferences are stored alongside the dated weeks. Device UI stays local.
const esc = (v) =>
  String(v).replace(
    /[&<>"']/g,
    (c) =>
      ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" })[
        c
      ],
  );
const cleanText = (s) => s.replace(/[<>]/g, "").trim();
const pref = (k) => state.meta?.[k] || {};
const write = (k) => ((state.meta ??= {})[k] ??= {});
const uid = () => Date.now() * 1000 + Math.floor(Math.random() * 1000);
const pinned = (i) => !!pref("pins")[week + "-" + i];
const rate = (id) => pref("ratings")[id] || 0;
const opinions = [
  "Unbewertet",
  "Lieblingsgericht",
  "Allen geschmeckt",
  "Mittelmässig",
  "Kindern nicht geschmeckt",
  "Nicht mehr einplanen",
];
const priceKey = (name, unit) =>
  encodeURIComponent(name.toLowerCase() + "|" + unit);
const number = (q) => Number(q.toFixed(2)).toLocaleString("de-CH");
const allRecipes = () => Object.values(recipes);
let chosenDays = [],
  multi = false,
  proposal,
  historyStack = [],
  lastSaved,
  installEvent;
function historyInit() {
  historyStack = [];
  lastSaved = structuredClone(state);
}
function record(label) {
  if (!lastSaved) {
    historyInit();
    return;
  }
  const diff = [];
  for (const k of new Set([...Object.keys(state), ...Object.keys(lastSaved)])) {
    if (k === "meta") {
      for (const field of new Set([
        ...Object.keys(state.meta || {}),
        ...Object.keys(lastSaved.meta || {}),
      ])) {
        const a = lastSaved.meta?.[field] || {},
          b = pref(field);
        for (const id of new Set([...Object.keys(a), ...Object.keys(b)]))
          if (JSON.stringify(a[id]) !== JSON.stringify(b[id]))
            diff.push([field, id, a[id], b[id]]);
      }
    } else if (JSON.stringify(state[k]) !== JSON.stringify(lastSaved[k]))
      diff.push([null, k, lastSaved[k], state[k]]);
  }
  if (diff.length && label !== false)
    historyStack.unshift({
      diff,
      label: label || "Wochenplan",
      at: new Date().toLocaleTimeString("de-CH", {
        hour: "2-digit",
        minute: "2-digit",
      }),
    });
  historyStack.length = Math.min(20, historyStack.length);
  lastSaved = structuredClone(state);
}
function historyView() {
  show(
    "<h2>Verlauf</h2><p>Die letzten 20 Änderungen auf diesem Gerät seit dem Öffnen der App. Du kannst sie der Reihe nach zurücknehmen.</p>" +
      (historyStack.length
        ? btn("undo", "Letzte Änderung rückgängig", "", "primary") +
          historyStack
            .map(
              (x) =>
                '<div class="ingredient">' +
                x.at +
                " · " +
                esc(x.label) +
                "</div>",
            )
            .join("")
        : "<p>Noch keine Änderungen.</p>"),
  );
}
function undoChange() {
  const entry = historyStack[0];
  if (!entry) return;
  if (
    entry.diff.some(
      ([field, k, , after]) =>
        !same((field ? pref(field) : state)[k], after) ||
        (field === "custom" &&
          !entry.diff.find((x) => x[0] === field && x[1] === k)[2] &&
          Object.values(state).some((x) => x.plan?.includes(+k))),
    )
  ) {
    alert(
      "Der Eintrag wurde inzwischen geändert oder ist im Plan. Rückgängig ist hier nicht möglich.",
    );
    return;
  }
  for (const [field, k, previous] of entry.diff) {
    const obj = field ? write(field) : state;
    if (previous === undefined) delete obj[k];
    else obj[k] = structuredClone(previous);
  }
  historyStack.shift();
  save(false);
  modal.close();
  render();
}
function toolbar() {
  if (!view) return "";
  return (
    '<div class="tools">' +
    (view === 1
      ? btn("addrecipe", icon("add"), "Eigenes Rezept hinzufügen", "primary")
      : btn("stock", icon("stock"), "Vorräte") +
        btn("extra", icon("add"), "Artikel hinzufügen", "primary")) +
    "</div>"
  );
}
function openMenu() {
  const action = (key, symbol, label) =>
    btn(key, icon(symbol) + label + icon("next"));
  show(
    '<h2>Mehr</h2><div class="menu-list">' +
      action("nextWeek", "sparkle", "Nächste Woche planen") +
      action("options", "gear", "Familie, Zeiten & Budget") +
      action("export", "export", "Kalenderexport") +
      action("generate", "sparkle", "Woche planen") +
      action("history", "history", "Verlauf") +
      action("family", "people", "Familienplan") +
      action("settings", "gear", "Einstellungen") +
      (!installed() && !dismissInstall
        ? action("hideInstall", "close", "Installationssymbol ausblenden")
        : "") +
      "</div><p>" +
      range() +
      " · Woche " +
      (cycle + 1) +
      "/5 · " +
      portionLabel() +
      "</p>",
  );
}
const pulseIds = [
  0, 4, 5, 10, 15, 16, 21, 28, 29, 34, 38, 40, 64, 65, 66, 67, 68, 69, 70, 71,
];
function category(r) {
  if (pulseIds.includes(r.id) || (r.variation && [1, 4, 8].includes(r.id % 10)))
    return "Hülsenfrüchte";
  if (r.items.some((x) => x.name.includes("Poulet"))) return "Poulet";
  if (r.items.some((x) => x.name.includes("Rind"))) return "Rind";
  return r.type;
}
function pack(name, unit) {
  const custom = pref("prices")[priceKey(name, unit)];
  if (custom) return custom;
  if (unit === "g" || unit === "ml") {
    const defaults = [
      [/filet|Lachs|Thon/i, 200, 7.8],
      [/Poulet|Rind/, 400, 9.9],
      [/Crème fraîche|Halbrahm|Frischkäse/, 200, 2.2],
      [/Käse|käse|Feta|Halloumi|Ricotta|Mozzarella/, 200, 3.6],
      [/Milch/, 1000, 1.9],
      [/Kürbis/, 600, 3.6],
      [/Rüebli|Kartoffeln/, 1000, 2.7],
      [
        /Reis|reis|Penne|Nudeln|nudeln|Hafer|Mehl|mehl|Spaghetti|spaghetti|Orzo|Makkaroni|Hörnli/,
        500,
        2.4,
      ],
      [/Bohnen|bohnen|Kichererbsen|Linsen \(gekocht/, 240, 1.6],
      [/Joghurt|joghurt/, 500, 1.95],
      [/Dill|Petersilie|Basilikum|Schnittlauch|Salbei/, 20, 1.8],
      [/Brot|brot/, 400, 3.4],
    ];
    const [, size, cost] = defaults.find(([r]) => r.test(name)) || [
      null,
      500,
      3.2,
    ];
    return { size, cost };
  }
  if (unit === "Stk.")
    return {
      size: 1,
      cost: /Eier/.test(name)
        ? 0.55
        : /Zwiebel|Knoblauch/.test(name)
          ? 0.35
          : /teig/.test(name)
            ? 3
            : 1,
    };
  return { size: 1, cost: ["EL", "TL", "Prise"].includes(unit) ? 0.12 : 2 };
}
const inSeason = (r, m) =>
  !r.season || r.season === Math.floor((m % 12) / 3) + 1;
function starch(r) {
  return (
    [
      "Kartoffel",
      "Reis|reis",
      "Spaghetti|Penne|Makkaroni|Nudeln|nudeln|Orzo|Farfalle|Tagliatelle|Hörnli",
      "Brot|brot|Pita|pita|tortilla",
      "Polenta|polenta",
      "Couscous|couscous",
      "Linsen",
      "Gnocchi",
    ].find((x) => r.items.some((a) => new RegExp(x).test(a.name))) || r.title
  );
}
function packBenefit(r, totals) {
  let benefit = 0;
  for (const x of r.items) {
    const old = totals.get(x.name) || 0;
    if (!old || !["g", "ml"].includes(x.unit)) continue;
    const { size } = pack(x.name, x.unit);
    const left = Math.ceil(old / size) * size - old;
    benefit += (Math.min(left, x.q) / size) * 3;
  }
  return benefit;
}
function suggest() {
  const recent = new Set();
  for (let k = -4; k <= 4; k++)
    if (k)
      for (const id of state[week + k * 7]?.plan ||
        weekDefaults(week + k * 7, pref("ratings")))
        recent.add(id);
  for (let d = week - 28; d < week + 35; d++)
    if (typeof lunch(d) === "number") recent.add(lunch(d));
  const fixed = plan.map((id, i) => (pinned(i) || off(week + i) ? id : null));
  const active = fixed.filter((id, i) => !off(week + i)),
    remaining = active.filter((id) => id === null).length;
  const fish = active.filter((id) => recipes[id]?.type === "Fisch").length;
  const veg = active.filter((id) => recipes[id]?.type === "Vegetarisch").length;
  const need = Math.min(3, Math.ceil(active.length * 0.42)),
    fishGoal = active.length >= 4 ? 1 : 0;
  if (
    fish > 1 ||
    remaining < Math.max(0, need - veg) + Math.max(0, fishGoal - fish) ||
    fixed.some(
      (id, i) =>
        id != null &&
        !off(week + i) &&
        (rate(id) === 5 ||
          recent.has(id) ||
          (limitFor(i) && recipes[id].min > limitFor(i))),
    )
  )
    return null;
  const pool = allRecipes().filter(
    (r) =>
      !recent.has(r.id) &&
      !fixed.includes(r.id) &&
      rate(r.id) !== 5 &&
      inSeason(r, monthCH),
  );
  for (let attempt = 0; attempt < 40; attempt++) {
    const ids = fixed.slice(),
      totals = new Map(),
      bases = new Set();
    function count(r) {
      bases.add(starch(r));
      for (const x of r.items)
        totals.set(x.name, (totals.get(x.name) || 0) + x.q);
    }
    fixed.forEach((id) => {
      if (id !== null) count(recipes[id]);
    });
    let needsVeg = Math.max(0, need - veg),
      needFish = fishGoal > fish;
    const slots = ids
      .map((id, i) => (id === null ? i : -1))
      .filter((i) => i >= 0)
      .sort(() => Math.random() - 0.5);
    for (const i of slots) {
      const kind = needFish ? "Fisch" : needsVeg ? "Vegetarisch" : "";
      const candidates = pool.filter(
        (r) =>
          !ids.includes(r.id) &&
          (!limitFor(i) || r.min <= limitFor(i)) &&
          (kind ? r.type === kind : r.type !== "Fisch"),
      );
      const score = (r) =>
        Math.random() * 6 +
        (pref("kids")[r.id] ? (pref("kids")[r.id] - 3) * 2 : 0) +
        ([ids[i - 1], ids[i + 1]].some((id) => nearMeals(r, recipes[id]))
          ? -18
          : 0) +
        (r.variation &&
        ids.some((id) => recipes[id]?.variation && id % 10 === r.id % 10)
          ? -10
          : 0) +
        r.items.reduce(
          (s, x) =>
            s + (pref("inventory")[priceKey(x.name, x.unit)]?.q ? 3 : 0),
          0,
        ) +
        [0, 4, 2, -1, -4, -100][rate(r.id)] +
        (bases.has(starch(r)) ? -4 : 2) +
        (i >= 5 && r.min > 30 ? 5 : 0) +
        packBenefit(r, totals) +
        r.items.reduce(
          (v, x) =>
            v +
            (x.name in windowsCH ? (available(x.name, monthCH) ? 1 : -8) : 0),
          0,
        ) -
        (plan.includes(r.id) ? 7 : 0);
      const best = candidates
        .map((r) => [score(r), r])
        .sort((a, b) => b[0] - a[0])[0]?.[1];
      if (!best) break;
      ids[i] = best.id;
      count(best);
      if (needFish) needFish = false;
      else if (needsVeg) needsVeg--;
    }
    if (ids.every((id) => id !== null)) return ids;
  }
  return null;
}
function generateWeek() {
  proposal = planPreview();
  show(
    "<h2>Neue Woche</h2><p>" +
      range() +
      " · Mit euren Zeiten, Bewertungen und Vorräten. Fixierte Tage bleiben erhalten.</p>" +
      (proposal ? priceHint(proposal) : "") +
      btn("options", "Zeiten & Budget") +
      plan
        .map((id, i) =>
          btn(
            "pin:" + i,
            "<span>" +
              days[i] +
              " · " +
              (pinned(i) ? "Fixiert" : "Fixieren") +
              "</span><b>" +
              titleFor(off(week + i) || (proposal?.[i] ?? id)) +
              "</b>",
            "",
            pinned(i) ? "pick fixed-day" : "pick",
          ),
        )
        .join("") +
      (proposal
        ? btn("apply", "Woche übernehmen", "", "primary") +
          btn("generate", "Noch ein Vorschlag")
        : '<p role="alert">Kein passender Plan. Löse Fixierungen oder ändere ausgeschlossene Bewertungen.</p>'),
  );
}
function applyWeek() {
  if (!proposal) return;
  const checks = { ...state[week]?.checks };
  for (const k in checks)
    if (!/^\d-\d+-L:/.test(k) && plan[+k[0]] !== proposal[+k[0]])
      delete checks[k];
  state[week] = { plan: proposal, checks };
  save("Neue Woche");
  modal.close();
  render();
}
// Stored values run from 1 (favourite) to 5 (excluded). Zero means unrated.
const starCount = (id) => (rate(id) ? 6 - rate(id) : 0);
const starIcon = (filled) =>
  `<svg aria-hidden="true" viewBox="0 0 24 24" fill="${filled ? "currentColor" : "none"}" stroke="currentColor" stroke-width="1.6" stroke-linejoin="round"><path d="m12 2 3.06 6.32 6.94 1.01-5 4.93 1.18 6.96L12 18l-6.18 3.22L7 14.26 2 9.33l6.94-1.01Z"/></svg>`;
const starValues = [1, 2, 3, 4, 5];
function starSummary(id) {
  const count = starCount(id);
  if (!count) return "";
  const label = count + " von 5 Sternen · " + opinions[rate(id)];
  return `<span class="star-summary" role="img" aria-label="${label}" title="${label}">${starValues.map((n) => starIcon(n <= count)).join("")}</span>`;
}
function ratingPanel(id) {
  const count = starCount(id);
  return `<section class="rating">
    <div class="rating-title"><b>Bewertung</b>${count ? '<button data-a="rate:0">Zurücksetzen</button>' : ""}</div>
    <div class="star-picker" role="group" aria-label="Rezept bewerten">${starValues
      .map((n) => {
        const label =
          n + (n === 1 ? " Stern" : " Sterne") + " · " + opinions[6 - n];
        return `<button data-a="rate:${6 - n}" aria-label="${label}" aria-pressed="${n === count}" title="${label}">${starIcon(n <= count)}</button>`;
      })
      .join("")}</div>
    <div role="status">${count ? count + " von 5 · " + opinions[rate(id)] : "Noch nicht bewertet"}</div>
    <div class="star-hint">1 Stern schliesst das Rezept aus · 5 Sterne machen es zum Favoriten</div>
  </section>`;
}
function customRecipe(r) {
  return {
    ...r,
    title: esc(r.title),
    items: r.items.map((x) => ({ ...x, name: esc(x.name), unit: esc(x.unit) })),
    steps: r.steps.map(esc),
  };
}
function settings() {
  show(
    "<h2>Einstellungen</h2><h3>Darstellung</h3>" +
      btn(
        "theme",
        document.documentElement.classList.contains("night")
          ? "Helles Design"
          : "Dunkles Design",
        "",
        "primary",
      ) +
      '<div id="installSettings">' +
      installSettings() +
      "</div>" +
      '<p id="offlineInfo"></p>' +
      btn(
        "awake",
        awake ? "Display ausschalten lassen" : "Display wach halten",
      ) +
      '<p id="awakeInfo"></p>',
  );
  if ("caches" in window)
    caches
      .keys()
      .then((keys) => {
        if ($("#offlineInfo"))
          $("#offlineInfo").textContent =
            keys.includes(CACHE_NAME) && navigator.serviceWorker.controller
              ? "App und Rezepte sind offline verfügbar."
              : "Für den ersten Offline-Start online vollständig laden und erneut öffnen.";
      })
      .catch(() => {});
}
// Shopping actions
const labelAmount = (x, q) => number(q) + " " + x.unit;
const stockMatch = (name) =>
  Object.values(pref("stock")).some(
    (x) => esc(x).toLowerCase() === name.toLowerCase(),
  );
const entries = () =>
  Object.entries(pref("extra")).filter(([, x]) => x.week === week);
const input = (name, title, value = "", attrs = "") =>
  `<label>${title}<input name="${name}" value="${esc(value)}" ${attrs}></label>`;
const submit = (title) =>
  '<button class="primary" type="submit">' + title + "</button>";
const val = (form, name) => form.elements.namedItem(name).value.trim();
function extraForm() {
  show(
    "<h2>Artikel hinzufügen</h2><p>Für die ganze Woche · " +
      range() +
      '</p><form id="extraform">' +
      input(
        "item",
        "Artikel",
        "",
        'maxlength="70" required placeholder="z. B. Windeln"',
      ) +
      '<div class="duo">' +
      input(
        "q",
        "Menge",
        1,
        'type="number" min="0.01" max="99999" step="any" required',
      ) +
      input("unit", "Einheit", "Stk.", 'maxlength="15" required') +
      "</div>" +
      input(
        "price",
        "Gesamtpreis in CHF (optional)",
        "",
        'type="number" min="0" step="0.01"',
      ) +
      submit("Hinzufügen") +
      "</form>",
  );
  $("#extraform").onsubmit = (e) => {
    e.preventDefault();
    const f = e.target;
    const name = cleanText(val(f, "item")),
      unit = cleanText(val(f, "unit"));
    if (!name || !unit) return;
    write("extra")[uid()] = {
      name,
      q: +val(f, "q"),
      unit,
      price: +val(f, "price"),
      done: false,
      week,
    };
    save("Artikel hinzugefügt");
    modal.close();
    openOnly = false;
    shopping();
    $(".scroll").scrollTop = 0;
  };
}
function stockForm() {
  show(
    "<h2>Vorräte</h2>" +
      btn("qty", "Vorratsmengen verwalten", "", "primary") +
      '<h3>Immer vorhanden</h3><p>Diese Zutaten bleiben in allen Wochen ausgeblendet, bis du sie hier wieder freigibst. Die Rezepte behalten ihre Mengen.</p><form id="inventory">' +
      input("stock", "Zutat", "", 'required maxlength="70" list="foods"') +
      '<datalist id="foods">' +
      [...new Set(allRecipes().flatMap((r) => r.items.map((x) => x.name)))]
        .sort()
        .map((n) => '<option value="' + n + '"></option>')
        .join("") +
      "</datalist>" +
      submit("Als Vorrat merken") +
      "</form>" +
      Object.entries(pref("stock"))
        .map(([id, s]) =>
          btn("unstock:" + id, esc(s) + " · Entfernen", "", "put"),
        )
        .join("") +
      btn("packages", "Preise und Packungen"),
  );
  $("#inventory").onsubmit = (e) => {
    e.preventDefault();
    const n = cleanText(val(e.target, "stock"));
    if (n && !stockMatch(esc(n))) write("stock")[uid()] = n;
    save("Vorrat");
    shopping();
    stockForm();
  };
}
function packView() {
  show(
    "<h2>Preise und Packungen</h2><p>Beispielwerte in CHF, keine Händlerpreise. Ändere Packungsgrösse und Preis passend zu deinem Laden. Bei loser Ware kannst du die benötigte Menge eintragen.</p>" +
      rows
        .map((x, i) =>
          btn(
            "price:" + i,
            x.name +
              " · " +
              labelAmount(x, x.size) +
              " für CHF " +
              x.cost.toFixed(2) +
              " · Rest " +
              labelAmount(x, x.leftover) +
              " " +
              esc(pref("sources")[priceKey(x.name, x.unit)] || ""),
            "",
            "put",
          ),
        )
        .join("") +
      btn("stock", "Vorräte"),
  );
}
function priceForm(index) {
  selectedPrice = null;
  const x = rows[index];
  show(
    "<h2>" +
      x.name +
      '</h2><form id="pricing">' +
      input(
        "size",
        "Packungsgrösse in " + x.unit,
        x.size,
        'required type="number" min="0.01" step="any"',
      ) +
      input(
        "cost",
        "Preis pro Packung in CHF",
        x.cost,
        'type="number" min="0" step="0.01" required',
      ) +
      submit("Speichern") +
      "</form>" +
      '<details class="kitchen"><summary>Coop / Migros · Barcode</summary><p><a href="https://prices.openfoodfacts.org/" target="_blank" rel="noopener">Open Prices</a> · gemeldete Preise, ohne Aktualitätsgarantie. Nur der Barcode wird zur Produktsuche verwendet.</p><input id="barcode" inputmode="numeric" aria-label="Barcode" placeholder="EAN">' +
      btn("offers:" + index, "Preise suchen") +
      '<div id="offers"></div></details>' +
      btn("stockrow:" + index, "Schon vorhanden · als Vorrat merken"),
  );
  $("#pricing").onsubmit = (e) => {
    e.preventDefault();
    if (selectedPrice)
      write("sources")[priceKey(x.name, x.unit)] = selectedPrice;
    else delete write("sources")[priceKey(x.name, x.unit)];
    write("prices")[priceKey(x.name, x.unit)] = {
      size: +val(e.target, "size"),
      cost: +val(e.target, "cost"),
    };
    save("Preis geändert");
    shopping();
    packView();
  };
}
function addShoppingUI() {
  let total = 0;
  for (const x of rows) {
    const need = x.parts.filter((p) => !p.done).reduce((s, p) => s + p.q, 0);
    const { size, cost } = pack(x.name, x.unit);
    const count = Math.ceil(need / size);
    Object.assign(x, { size, cost, leftover: count * size - need });
    total += count * cost;
  }
  let unknown = 0;
  const extras = entries()
    .map(([id, x]) => {
      if (!x.done) {
        total += x.price;
        if (!x.price) unknown++;
      }
      if (openOnly && x.done) return "";
      return `<div class="extra"><label><input type="checkbox" data-extra="${id}" ${x.done ? "checked" : ""}><span>${esc(x.name)}</span><b>${number(x.q)} ${esc(x.unit)}</b></label>${btn("remove:" + id, icon("close"), "Artikel entfernen")}</div>`;
    })
    .join("");
  $(".scroll").insertAdjacentHTML(
    "afterbegin",
    (pref("budget").max ? priceHint(plan) : "") +
      '<div class="budget">' +
      btn(
        "packages",
        icon("stock") + "≈ CHF " + total.toFixed(2) + icon("next"),
        "Packungen und Preise · Schätzung für offene Einkäufe",
      ) +
      (unknown ? "<p>" + unknown + " ohne Preis</p>" : "") +
      "</div>" +
      (extras ? "<h4>Zusätzlich für diese Woche</h4>" + extras : ""),
  );
  $(".pills").insertAdjacentHTML(
    "afterend",
    btn(
      "multi",
      icon("calendar") + (multi ? "Fertig" : "Tage wählen"),
      "",
      "multi",
    ),
  );
  document.querySelectorAll(".pills button").forEach((el, i) => {
    const active = multi ? chosenDays.includes(i - 1) : selected === i - 1;
    el.classList.toggle("on", active);
    el.setAttribute("aria-pressed", active);
  });
  if (multi)
    $(".summary").textContent = chosenDays
      .map((i) => days[i].slice(0, 2))
      .join(" · ");
}
function selectDays(i) {
  if (i === -1) {
    multi = false;
    selected = -1;
    chosenDays = [];
  } else if (multi) {
    if (chosenDays.includes(i)) {
      if (chosenDays.length > 1) chosenDays = chosenDays.filter((d) => d !== i);
    } else chosenDays.push(i);
    chosenDays.sort();
  } else selected = i;
  shopping();
}
// Cooker and independent countdowns
let cooking = null,
  awake = false,
  lock,
  autoAwake = false,
  timers = [];
async function setAwake(on) {
  awake = on;
  try {
    if (!on) {
      await lock?.release();
      lock = null;
    } else if (!lock || lock.released)
      lock = await navigator.wakeLock.request("screen");
  } catch {
    awake = false;
  }
  if ($("#awakeInfo"))
    $("#awakeInfo").textContent = awake
      ? "Display bleibt bei geöffneter App aktiv."
      : "Display-Sperre aktiv oder vom Browser nicht unterstützt.";
}
document.addEventListener("visibilitychange", () => {
  if (!document.hidden && awake) setAwake(true);
});
function cook(id, step = 0) {
  const r = recipes[id];
  if (!cooking) {
    autoAwake = !awake;
    setAwake(true);
  }
  cooking = { id, step };
  const s = r.steps[step];
  const time = s.match(/(\d+)\s*Min/);
  show(
    `<div class="cook"><h2>${r.title}</h2><p>Schritt ${step + 1} von ${r.steps.length}</p><progress max="${r.steps.length}" value="${step + 1}"></progress><div class="instruction">${s}</div>
 <div class="duo">${btn(step ? "backstep" : "close", step ? "Zurück" : "Schliessen")}${btn(step === r.steps.length - 1 ? "close" : "nextstep", step === r.steps.length - 1 ? "Fertig" : "Weiter", "", "primary")}</div>
 <details open><summary>Mengen für ${portionLabel()}</summary>${r.items.map((x) => '<div class="ingredient">' + x.name + "<b>" + labelAmount(x, x.q) + "</b></div>").join("")}</details>
 <div id="awakeInfo"></div></div>` + timerForm(time?.[1] || 5),
  );
  tick();
}
function timerForm(min) {
  return (
    '<h3>Küchentimer</h3><div class="duo"><input aria-label="Minuten" id="minutes" type="number" step="0.1" min="0.1" max="600" value="' +
    min +
    '">' +
    btn("timer", "Min. starten") +
    '</div><div id="clocks"></div>'
  );
}
function tick() {
  const live = timers
    .map((t) => {
      const sec = Math.max(0, Math.ceil((t.until - Date.now()) / 1000));
      if (!sec && !t.done) {
        t.done = true;
        navigator.vibrate?.([200, 100, 200]);
        try {
          const oscillator = t.audio.createOscillator();
          oscillator.connect(t.audio.destination);
          oscillator.start();
          oscillator.stop(t.audio.currentTime + 0.6);
        } catch {}
      }
      return btn(
        "stop:" + t.id,
        t.label +
          " · " +
          (sec
            ? Math.floor(sec / 60) + ":" + String(sec % 60).padStart(2, "0")
            : "Fertig!") +
          " ×",
      );
    })
    .join("");
  if ($("#clocks")) $("#clocks").innerHTML = live;
  const bar = $("#timerbar");
  if (bar) {
    bar.hidden = !timers.length;
    bar.textContent = timers.some((t) => t.done)
      ? "Timer fertig"
      : timers.length + " Timer";
  }
}
setInterval(tick, 1000);
function startTimer() {
  const min = +$("#minutes").value;
  if (min < 0.1 || min > 600 || !Number.isFinite(min)) return;
  let audio;
  try {
    audio = new AudioContext();
    audio.resume();
  } catch {}
  timers.push({
    id: uid(),
    audio,
    label: cooking ? "Schritt " + (cooking.step + 1) : "Timer",
    until: Date.now() + min * 60000,
  });
  tick();
}
// Personal recipes: review every field before saving.
let draftImage = "",
  editingId = 0;
function editor(id = 0) {
  const r = pref("custom")[id];
  editingId = id;
  draftImage = r?.image || "";
  const options = (choices, active) =>
    choices
      .map(
        (s, i) =>
          "<option " + (i === active ? "selected" : "") + ">" + s + "</option>",
      )
      .join("");
  const types = ["Vegetarisch", "Fisch", "Fleisch"];
  show(
    "<h2>" +
      (r ? "Rezept bearbeiten" : "Eigenes Rezept") +
      "</h2><p>Mengen für vier Personen eintragen.</p>" +
      '<details><summary>Rezeptlink importieren</summary><p>Für frei zugängliche Seiten mit Rezeptdaten bei Swissmilk, FOOBY, Migusto, Betty Bossi, Chefkoch, GuteKueche.ch, die Essperten und Essen & Trinken.</p><input type="url" id="sourceURL" placeholder="https://…" aria-label="Rezeptadresse">' +
      btn("import", "Vorschau laden") +
      '<p id="notice" role="status"></p></details>' +
      '<form id="recipeform">' +
      input(
        "title",
        "Rezeptname",
        r ? escRaw(r.title) : "",
        'maxlength="120" required',
      ) +
      '<div class="duo">' +
      input(
        "min",
        "Minuten",
        r?.min || 25,
        'type="number" min="1" max="1440" required',
      ) +
      '<label>Kategorie<select name="kind">' +
      options(types, types.indexOf(r?.type)) +
      '</select></label></div><label>Saison<select name="season">' +
      options(
        ["Ganzjährig", "Winter", "Frühling", "Sommer", "Herbst"],
        r?.season || 0,
      ) +
      "</select></label>" +
      '<label>Zutaten · pro Zeile Menge, Einheit und Zutat<textarea required rows="5" name="ingredients" placeholder="250 g Reis&#10;2 Stk. Rüebli">' +
      esc(
        (r?.items || [])
          .map((x) => x.q + " " + x.unit + " " + x.name)
          .join("\n"),
      ) +
      '</textarea></label><label>Zubereitung · ein Schritt pro Zeile<textarea name="steps" rows="5" required>' +
      esc(r?.steps.join("\n") || "") +
      '</textarea></label><label>Eigenes Foto (optional)<input type="file" accept="image/*" id="upload"></label><p id="imageMsg">' +
      (draftImage ? "Foto gespeichert" : "") +
      '</p><p role="alert" id="editorError"></p>' +
      submit("Rezept speichern") +
      "</form>",
  );
  $("#upload").onchange = async (e) => {
    const file = e.target.files[0];
    if (!file) return;
    const b = $("#recipeform button");
    b.disabled = true;
    try {
      const img = await createImageBitmap(file),
        canvas = document.createElement("canvas"),
        d = Math.min(img.width, img.height);
      canvas.width = canvas.height = 280;
      canvas
        .getContext("2d")
        .drawImage(
          img,
          (img.width - d) / 2,
          (img.height - d) / 2,
          d,
          d,
          0,
          0,
          280,
          280,
        );
      img.close();
      const data = canvas.toDataURL("image/jpeg", 0.65);
      if (data.length >= 65000) throw Error();
      draftImage = data;
      $("#imageMsg").textContent = "Foto bereit";
    } catch {
      $("#imageMsg").textContent = "Bitte ein anderes Foto wählen.";
    } finally {
      b.disabled = false;
    }
  };
  $("#recipeform").onsubmit = saveRecipe;
}
function escRaw(s) {
  return s;
}
async function importURL() {
  const message = $("#notice"),
    f = $("#recipeform");
  message.textContent = "Lädt …";
  try {
    const url = new URL($("#sourceURL").value);
    const salad = baseRecipes[40];
    const local =
      url.hostname.replace(/^www\./, "") === "dieessperten.at" &&
      url.pathname.endsWith(
        "unser-rezepttipp-des-monats:-suesskartoffel-linsensalat",
      );
    const r = local
      ? {
          title: salad.title,
          items: salad.items.map((x) => x.q + " " + x.unit + " " + x.name),
          steps: salad.steps,
          time: "PT35M",
          yield: "4 (Tischzeit-Version)",
        }
      : await request({ action: "import", url: url.href }, deviceKey());
    if (!r.items) throw Error();
    const plain = (t) =>
      String(t)
        .replace(/<[^>]*>/g, " ")
        .replace(/&amp;/g, "&")
        .replace(/\s+/g, " ")
        .trim();
    f.elements.title.value = plain(r.title);
    f.elements.ingredients.value = r.items.map(plain).join("\n");
    f.elements.steps.value = r.steps.map(plain).join("\n");
    const t = String(r.time).match(/PT(?:(\d+)H)?(?:(\d+)M)?/);
    if (t) f.elements.min.value = Number(t[1] || 0) * 60 + Number(t[2] || 0);
    message.textContent =
      "Originalmenge: " +
      (r.yield || "unbekannt") +
      ". Bitte Mengen für vier, Kategorie, Einheiten und Schritte prüfen.";
  } catch {
    message.textContent =
      "Kein Import möglich. Bitte das Rezept unten von Hand erfassen.";
  }
}
function saveRecipe(e) {
  e.preventDefault();
  const f = e.target,
    id = editingId || uid(),
    lines = (n) => val(f, n).split("\n").map(cleanText).filter(Boolean);
  const items = lines("ingredients").map((s) => {
    const match = s.match(
      /^(\d+(?:[.,]\d+)?)\s*(?:(kg|ml|dl|cl|l|g|EL|TL|Prise|Stk\.?|Stück|Bund|Packung|Dose)\s+)?(.+)$/i,
    );
    if (!match) return null;
    let [, num, unit = "Stk.", name] = match,
      q = Number(num.replace(",", "."));
    unit = unit.toLowerCase();
    if (unit === "kg") {
      q *= 1000;
      unit = "g";
    }
    if (["l", "dl", "cl"].includes(unit)) {
      q *= { l: 1000, dl: 100, cl: 10 }[unit];
      unit = "ml";
    }
    unit =
      {
        stk: "Stk.",
        stück: "Stk.",
        "stk.": "Stk.",
        el: "EL",
        tl: "TL",
        prise: "Prise",
      }[unit] || unit;
    return q > 0 && q <= 100000 && name.length <= 70 ? { q, unit, name } : null;
  });
  const r = {
    id,
    title: cleanText(val(f, "title")),
    min: +val(f, "min"),
    type: val(f, "kind"),
    season: f.elements.season.selectedIndex,
    items,
    steps: lines("steps"),
    image: draftImage,
  };
  if (
    !r.title ||
    r.title.length > 120 ||
    !items.length ||
    items.length > 60 ||
    items.includes(null) ||
    !r.steps.length ||
    r.steps.length > 40 ||
    r.steps.some((x) => x.length > 1500)
  )
    return ($("#editorError").textContent =
      "Zutaten mit Zahl beginnen. Maximal 60 Zutaten und 40 Schritte à 1500 Zeichen.");
  if (JSON.stringify(state).length + JSON.stringify(r).length > 1000000)
    return ($("#editorError").textContent =
      "Speicher voll. Bitte Fotos verkleinern oder entfernen.");
  write("custom")[id] = r;
  save("Eigenes Rezept");
  modal.close();
  view = 1;
  render();
  detail(id, -1);
}
function moreActions(action, n) {
  switch (action) {
    case "menu":
      openMenu();
      break;
    case "settings":
      settings();
      break;
    case "theme":
      document.documentElement.classList.toggle("night");
      localStorage.tischTheme = document.documentElement.classList.contains(
        "night",
      )
        ? "night"
        : "light";
      settings();
      break;
    case "install":
      requestInstallation();
      break;
    case "hideInstall":
      modal.close();
      dismissInstall = true;
      try {
        localStorage.tischzeitHideInstall = "yes";
      } catch {}
      updateInstallUI();
      break;
    case "awake":
      setAwake(!awake);
      break;
    case "generate":
      generateWeek();
      break;
    case "apply":
      applyWeek();
      break;
    case "pin":
      if (off(week + n)) return true;
      write("pins")[week + "-" + n] = !pinned(n);
      save("Fixierung");
      generateWeek();
      break;
    case "history":
      historyView();
      break;
    case "undo":
      undoChange();
      break;
    case "rate": {
      const scroll = modal.scrollTop;
      write("ratings")[currentRecipe] = n;
      save("Bewertung");
      render();
      modal.querySelector(".rating").outerHTML = ratingPanel(currentRecipe);
      modal.scrollTop = scroll;
      modal
        .querySelector(`[data-a="rate:${n || 5}"]`)
        .focus({ preventScroll: true });
      break;
    }
    case "cook":
      cook(n);
      break;
    case "nextstep":
      cook(cooking.id, cooking.step + 1);
      break;
    case "backstep":
      cook(cooking.id, cooking.step - 1);
      break;
    case "timer":
      startTimer();
      break;
    case "timers":
      show("<h2>Timer</h2>" + timerForm(5));
      tick();
      break;
    case "stop":
      timers.find((t) => t.id === n)?.audio?.close();
      timers = timers.filter((t) => t.id !== n);
      tick();
      break;
    case "addrecipe":
      editor();
      break;
    case "editrecipe":
      editor(n);
      break;
    case "import":
      importURL();
      break;
    case "extra":
      extraForm();
      break;
    case "remove":
      delete write("extra")[n];
      save("Artikel entfernt");
      shopping();
      break;
    case "stock":
      stockForm();
      break;
    case "stockrow":
      write("stock")[uid()] = rows[n].name;
      save("Vorrat");
      shopping();
      stockForm();
      break;
    case "unstock":
      delete write("stock")[n];
      save("Vorrat");
      shopping();
      stockForm();
      break;
    case "packages":
      packView();
      break;
    case "price":
      priceForm(n);
      break;
    case "multi":
      multi = !multi;
      chosenDays = multi ? [selected < 0 ? 0 : selected] : [];
      if (!multi) selected = -1;
      shopping();
      break;
    default:
      return false;
  }
  return true;
}
let currentRecipe, currentDay;
const CACHE_NAME = "tischzeit-v14";
try {
  document.documentElement.classList.toggle(
    "night",
    localStorage.tischTheme === "night" ||
      (!localStorage.tischTheme &&
        matchMedia("(prefers-color-scheme: dark)").matches),
  );
} catch {}
const displayApp = matchMedia(
  "(display-mode: standalone), (display-mode: minimal-ui), (display-mode: window-controls-overlay)",
);
let appDetected = false,
  dismissInstall = false,
  installing = false;
try {
  dismissInstall = localStorage.tischzeitHideInstall === "yes";
} catch {}
function installed() {
  return displayApp.matches || navigator.standalone === true || appDetected;
}
function installSettings() {
  return installed()
    ? '<p role="status">Tischzeit ist als App installiert.</p>'
    : btn("install", "Tischzeit installieren", "", "primary");
}
function updateInstallUI() {
  document.getElementById("installBar").hidden =
    installed() || dismissInstall || installing;
  const panel = document.getElementById("installSettings");
  if (panel) panel.innerHTML = installSettings();
  const help = document.getElementById("installHelp");
  if (help)
    help.innerHTML = installed()
      ? '<p role="status">Tischzeit ist installiert.</p>'
      : installHelp();
}
function installHelp() {
  const ua = navigator.userAgent;
  const ios =
    /iPhone|iPad|iPod/.test(ua) ||
    (/Macintosh/.test(ua) && navigator.maxTouchPoints > 1);
  const steps = ios
    ? [
        "Tischzeit in Safari öffnen und auf <b>Teilen</b> tippen.",
        "<b>Zu Home-Bildschirm hinzufügen</b> wählen.",
        "Falls angezeigt, <b>Als Web-App öffnen</b> aktivieren und mit <b>Hinzufügen</b> bestätigen.",
      ]
    : /Android/i.test(ua)
      ? [
          "Tischzeit in Chrome öffnen und oben rechts auf <b>⋮</b> tippen.",
          "<b>Zum Startbildschirm hinzufügen</b> oder <b>App installieren</b> wählen.",
          "Mit <b>Installieren</b> bestätigen. Wenn nur eine Verknüpfung verfügbar ist, öffnet das Symbol den Browser.",
        ]
      : [
          "Diese Seite in Chrome oder Edge öffnen.",
          "Über das Installationssymbol in der Adressleiste oder das Browsermenü <b>Tischzeit installieren</b> wählen, sofern verfügbar.",
          "Die Installation bestätigen.",
        ];
  return (
    (installEvent ? btn("install", "Jetzt installieren", "", "primary") : "") +
    "<ol>" +
    steps.map((s) => "<li>" + s + "</li>").join("") +
    "</ol><p>Ist die App schon installiert, öffne sie über das Tomaten-Symbol.</p>"
  );
}
function showInstallHelp() {
  show(
    '<div class="recipehead"><img src="app192.png" width="60" height="60" alt=""><h2>Tischzeit installieren</h2></div><div id="installHelp">' +
      installHelp() +
      "</div>",
  );
}
async function requestInstallation() {
  if (installed() || installing) return;
  if (!installEvent) return showInstallHelp();
  const promptEvent = installEvent;
  installEvent = null;
  installing = true;
  try {
    await promptEvent.prompt();
    const choice = await promptEvent.userChoice;
    if (
      choice?.outcome === "accepted" &&
      document.getElementById("installHelp")
    )
      modal.close();
  } catch {
    if (!installed()) showInstallHelp();
  } finally {
    installing = false;
    updateInstallUI();
  }
}
window.addEventListener("beforeinstallprompt", (e) => {
  e.preventDefault();
  installEvent = e;
  appDetected = false;
  updateInstallUI();
});
window.addEventListener("appinstalled", () => {
  appDetected = true;
  installEvent = null;
  updateInstallUI();
});
displayApp.addEventListener?.("change", updateInstallUI);
async function detectInstallation() {
  updateInstallUI();
  if (displayApp.matches || !navigator.getInstalledRelatedApps) return;
  try {
    const apps = await navigator.getInstalledRelatedApps();
    const url = document.querySelector("link[rel=manifest]").href;
    if (
      !installEvent &&
      apps.some((app) => app.platform === "webapp" && app.url === url)
    ) {
      appDetected = true;
      updateInstallUI();
    }
  } catch {}
}
window.addEventListener("pageshow", detectInstallation);
if ("serviceWorker" in navigator && location.protocol.startsWith("http")) {
  const sw = navigator.serviceWorker;
  if (sw.controller)
    sw.addEventListener(
      "controllerchange",
      () => {
        const button = document.createElement("button");
        button.className = "primary";
        button.id = "updateReady";
        button.textContent = "Neue Version laden";
        button.onclick = () => location.reload();
        document.querySelector("header").after(button);
      },
      { once: true },
    );
  sw.register("./sw.js", { updateViaCache: "none" }).catch(() => {});
}
document.querySelector("dialog").addEventListener("close", () => {
  if (cooking && autoAwake) setAwake(false);
  cooking = null;
});

;
const $ = (s) => document.querySelector(s);
const icon = (k) =>
  '<svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">' +
  (glyphs[k] || glyphs.star) +
  "</svg>";
const btn = (action, body, label = "", cls = "") =>
  `<button data-a="${action}" class="${cls}" ${label ? 'aria-label="' + label + '" title="' + label + '"' : ""}>${body}</button>`;
const days =
  "Montag Dienstag Mittwoch Donnerstag Freitag Samstag Sonntag".split(" ");
const tabs = ["Kalender", "Rezepte", "Einkauf"];
const modal = $("dialog");
const now = new Date(),
  DAY = 86400000;
const today = Date.UTC(now.getFullYear(), now.getMonth(), now.getDate()) / DAY;
const monday = today - ((now.getDay() + 6) % 7);
let week = monday,
  view = 0,
  selected = -1,
  plan,
  cycle,
  base,
  state = {},
  target = -1,
  assigning = -1;
try {
  state = JSON.parse(localStorage.tischzeit || "{}");
} catch {}
historyInit();
function save(label) {
  record(label);
  if (window.familySync?.save()) return;
  try {
    localStorage.tischzeit = JSON.stringify(state);
  } catch {
    $("footer").textContent =
      "Speichern nicht möglich. Änderungen gelten nur bis zum Neuladen.";
  }
}
const date = (i) => new Date((week + i) * DAY);
const fmt = (i, month = "long") =>
  date(i).toLocaleDateString("de-CH", {
    day: "numeric",
    month,
    timeZone: "UTC",
  });
function range() {
  const same = date(0).getUTCMonth() === date(6).getUTCMonth();
  return (
    (same ? date(0).getUTCDate() + "." : fmt(0)) +
    " – " +
    fmt(6) +
    " " +
    date(6).getUTCFullYear()
  );
}
const photo = (id) => {
  if (id >= 1000) {
    const img = recipes[id]?.image;
    return img && /^data:image\/jpeg;base64,[a-zA-Z0-9+/=]+$/.test(img)
      ? '<img class="photo" alt="" src="' + img + '">'
      : '<span class="photo blank">' + icon("book") + "</span>";
  }
  if (id >= 100) {
    const b = Math.floor((id - 100) / 10),
      f = id % 10,
      sheet = Math.floor(b / 5) + 3 * Math.floor(f / 5);
    return `<span class="photo" style="background-image:url(menu${sheet}.webp);background-size:500% 500%;background-position:${(f % 5) * 25}% ${(b % 5) * 25}%"></span>`;
  }
  if (id >= 43) {
    const n = (id - 43) % 9;
    return `<span class="photo" style="background-image:url(food${6 + Math.floor((id - 43) / 9)}.webp);background-position:${(n % 3) * 50}% ${Math.floor(n / 3) * 50}%"></span>`;
  }
  if (id >= 40)
    return `<span class="photo" style="background-image:url(food5.webp);background-size:306% 102%;background-position:${(id - 40) * 50}% 50%"></span>`;
  const n = id % 8;
  return `<span class="photo" style="background-image:url(food${Math.floor(id / 8)}.webp);background-position:${(n % 3) * 50}% ${Math.floor(n / 3) * 50}%"></span>`;
};
const meta = (r, showStars = true) =>
  `<small>${icon("time")}${r.min} Min. <i class="${r.type}">${r.type}</i></small>${showStars ? starSummary(r.id) : ""}`;
const calendarRoutes = {
  daily: "tag.html",
  weekly: "index.html",
  monthly: "monat.html",
};
function initialCalendarMode() {
  const path = location.pathname.split("/").pop();
  if (path === "tag.html") return "daily";
  if (path === "monat.html") return "monthly";
  const mode = new URLSearchParams(location.search).get("ansicht");
  if (mode === "monat") return "monthly";
  if (mode === "tag") return "daily";
  try {
    if (
      path !== "index.html" &&
      ["daily", "monthly"].includes(localStorage.tischStart)
    )
      return localStorage.tischStart;
  } catch {}
  return "weekly";
}
let calendarMode = initialCalendarMode(),
  focusDate = today;
const calendarMonday = (day) =>
  day - ((new Date(day * DAY).getUTCDay() + 6) % 7);
const calendarLabel = (day) =>
  new Date(day * DAY).toLocaleDateString("de-CH", {
    weekday: "long",
    day: "numeric",
    month: "long",
    timeZone: "UTC",
  });
function focusCalendar(day) {
  focusDate = day;
  week = calendarMonday(day);
}
function calendarHeader() {
  const d = new Date(focusDate * DAY);
  const title =
    calendarMode === "daily"
      ? d.toLocaleDateString("de-CH", {
          weekday: "short",
          day: "numeric",
          month: "short",
          year: "numeric",
          timeZone: "UTC",
        })
      : calendarMode === "monthly"
        ? monthName(d.getUTCMonth() + 1) + " " + d.getUTCFullYear()
        : range();

  const compact =
    date(0).getUTCMonth() === date(6).getUTCMonth()
      ? date(0).getUTCDate() +
        ".–" +
        fmt(6, "short") +
        " " +
        date(6).getUTCFullYear()
      : date(0).getUTCDate() +
        "." +
        (date(0).getUTCMonth() + 1) +
        ".–" +
        date(6).getUTCDate() +
        "." +
        (date(6).getUTCMonth() + 1) +
        "." +
        date(6).getUTCFullYear();
  return `<section class="cal-head" data-mode="${calendarMode}" aria-label="Mahlzeitenkalender">
    <h1 class="visually-hidden">${{ daily: "Tagesansicht", weekly: "Wochenansicht", monthly: "Monatsansicht" }[calendarMode]}</h1>
    <div class="cal-mode" role="group" aria-label="Kalenderansicht">
    ${Object.keys(calendarRoutes)
      .map(
        (mode) =>
          `<button data-a="${mode}" aria-pressed="${calendarMode === mode}">${icon({ daily: "sun", weekly: "week", monthly: "calendar" }[mode])}${{ daily: "Tag", weekly: "Woche", monthly: "Monat" }[mode]}</button>`,
      )
      .join("")}</div>
    <div class="dates">
    ${btn("prev", icon("prev"), calendarMode === "monthly" ? "Vorheriger Monat" : calendarMode === "daily" ? "Vorheriger Tag" : "Vorherige Woche")}
    <label class="cal-title"><b aria-live="polite">${calendarMode === "weekly" ? '<span class="wide-date">' + title + '</span><span class="short-date">' + compact + "</span>" : title}</b><input type="date" id="jump-date" min="1900-01-01" max="2199-12-31" aria-label="Datum auswählen" value="${d.toISOString().slice(0, 10)}"></label>
    ${btn("next", icon("next"), calendarMode === "monthly" ? "Nächster Monat" : calendarMode === "daily" ? "Nächster Tag" : "Nächste Woche")}
    ${btn(week === monday && calendarMode === "weekly" ? "today" : "now", icon("today"), "Heute", "cal-now")}
    ${calendarMode === "weekly" ? btn("generate", icon("sparkle"), "Woche planen", "plan-icon") : ""}
    </div>
    ${calendarMode !== "daily" ? "" : '<div class="week-strip">' + days.map((day, i) => btn("jump:" + i, "<span>" + day.slice(0, 2) + "</span><b>" + date(i).getUTCDate() + "</b>", calendarLabel(week + i) + " · " + recipes[plan[i]].title, week + i === focusDate && calendarMode === "daily" ? "is-today" : week + i === today ? (calendarMode === "daily" ? "chosen" : "is-today") : week + i === focusDate ? "chosen" : "")).join("") + "</div>"}
  </section>`;
}
function monthGrid() {
  const d = new Date(focusDate * DAY),
    yr = d.getUTCFullYear(),
    m = d.getUTCMonth();
  const start = Date.UTC(yr, m, 1) / DAY,
    end = Date.UTC(yr, m + 1, 1) / DAY;
  let html =
    '<div class="month-grid">' +
    days
      .map((day) => '<div class="week-name">' + day.slice(0, 2) + "</div>")
      .join("");
  const menus = new Map();
  for (let w = calendarMonday(start); w < end; w += 7) {
    const season = new Date((w + 3) * DAY).getUTCMonth() + 1;
    if (!menus.has(season)) menus.set(season, seasonalRecipes(season));
    const ids = state[w]?.plan || weekDefaults(w, pref("ratings"));
    ids.forEach((id, i) => {
      const day = w + i;
      const r = menus.get(season)[id] || recipes[id];
      const skip = off(day);
      const caption = skip ? titleFor(skip) : r.title;
      const number = new Date(day * DAY).getUTCDate();
      const label = calendarLabel(day) + " · " + caption;
      const cls =
        "month-meal" +
        (day < start || day >= end ? " outside" : "") +
        (day === today ? " is-today" : "") +
        (day === focusDate ? " chosen" : "");
      html += btn(
        "calendarDay:" + day,
        "<b>" +
          number +
          "</b>" +
          (skip
            ? '<span class="photo blank">' +
              icon(skip === "away" ? "sun" : "cook") +
              "</span>"
            : photo(id)) +
          '<span class="dish-name">' +
          caption +
          "</span>",
        label,
        cls,
      );
    });
  }
  return html + '</div><h2 class="week-caption">' + range() + "</h2>";
}
function moveMonth(offset) {
  const d = new Date(focusDate * DAY);
  const first = Date.UTC(d.getUTCFullYear(), d.getUTCMonth() + offset, 1) / DAY;
  const last =
    Date.UTC(d.getUTCFullYear(), d.getUTCMonth() + offset + 1, 0) / DAY;
  focusCalendar(Math.min(first + d.getUTCDate() - 1, last));
}
function jumpToMeal(i) {
  const meal = $('[data-a="show:' + i + '"]');
  meal.focus({ preventScroll: true });
  meal.scrollIntoView({
    block: "center",
    behavior: matchMedia("(prefers-reduced-motion: reduce)").matches
      ? "instant"
      : "smooth",
  });
}

function render() {
  if (calendarMonday(focusDate) !== week)
    focusDate = week === monday ? today : week + 3;
  monthCH = date(3).getUTCMonth() + 1;
  recipes = Object.fromEntries(
    [
      ...seasonalRecipes(monthCH),
      ...Object.values(pref("custom")).map(customRecipe),
    ].map((r) => [r.id, scaled(r)]),
  );
  cycle = ((((week - Date.UTC(2026, 11, 21) / DAY) / 7) % 5) + 5) % 5;
  base = weekDefaults(week, pref("ratings"));
  plan = state[week]?.plan || base;
  $("nav").innerHTML = tabs
    .map((t, i) =>
      btn(
        "tab:" + i,
        icon(["calendar", "book", "bag"][i]) + t,
        "",
        view === i ? "on" : "",
      ),
    )
    .join("");
  $("nav .on").setAttribute("aria-current", "page");
  $("main").dataset.view = view;
  if (view === 0 && calendarMode === "daily") {
    $("main").innerHTML = calendarHeader() + dailyMeal();
    return;
  }
  const controls =
    '<div class="dates flex items-center justify-between">' +
    btn("prev", icon("prev"), "Vorherige Woche") +
    "<b>" +
    range() +
    "</b>" +
    btn("next", icon("next"), "Nächste Woche") +
    (week !== monday ? btn("now", icon("today"), "Heute") : "") +
    "</div>";
  const heading = `<div class="page-title"><h1>${view === 1 ? "Rezepte" : "Einkauf"}</h1>${toolbar()}</div>${view === 2 ? controls : ""}`;
  $("main").innerHTML =
    (view === 0
      ? calendarHeader() + (calendarMode === "monthly" ? monthGrid() : "")
      : heading) +
    (view === 1
      ? search() + seasonInfo(allRecipes().map((r) => r.id))
      : `<div class="${view ? "full mx-auto" : "layout grid items-start gap-7 lg:grid-cols-[minmax(0,1.7fr)_minmax(360px,1fr)]"}">
    ${
      view
        ? ""
        : '<section class="grid min-w-0 gap-3">' +
          plan.map(row).join("") +
          (plan.some((x, i) => x !== base[i])
            ? btn("reset", "Standardwoche wiederherstellen")
            : "") +
          "</section>"
    }
    <aside class="${view ? "" : "hidden lg:block lg:sticky lg:top-5"}"></aside>
    </div>` + seasonInfo(plan));
  if (view === 1) {
    target = -1;
    results();
  } else shopping();
}
function row(id, i) {
  const r = recipes[id],
    active = week + i === today;
  const skip = off(week + i);
  return `<article data-index-day="${i}" class="flex items-center ${active ? "today" : ""}">
    ${btn(
      "show:" + i,
      `<span class="date-tile"><span>${days[i].slice(0, 2)}</span><b>${date(i).getUTCDate()}</b></span>` +
        (skip
          ? '<span class="photo blank">' +
            icon(skip === "away" ? "sun" : "cook") +
            "</span>"
          : photo(id)) +
        `<span class="info min-w-0">
    <span class="day">${active ? "Heute" : days[i]}</span>
    <span class="title block">${skip ? titleFor(skip) : r.title}</span>${skip ? "" : meta(r)}${skip === "away" ? "" : slotNote(week + i)}</span>`,
      "",
      "meal flex-1 min-w-0",
    )}
    ${btn("swap:" + i, icon("swap"), "Rezept tauschen für " + days[i], "swap")}</article>`;
}
function search() {
  return (
    '<div class="filters flex gap-2 items-center"><div class="relative flex-1 min-w-0">' +
    icon("search") +
    '<input type="search" placeholder="Rezept oder Zutat" aria-label="Rezept oder Zutat"></div><select aria-label="Kategorie"><option>Alle</option><option>Vegetarisch</option><option>Fisch</option><option>Fleisch</option><option>Favoriten</option><option>Eigene</option><option>Hülsenfrüchte</option><option>Poulet</option><option>Rind</option><option>Ausgeschlossen</option><option>Bis 20 Min.</option></select></div><div class="results grid gap-3"></div>'
  );
}
function results() {
  const root = modal.open ? modal : $("main");
  const normalize = (s) =>
    s
      .toLowerCase()
      .replaceAll("ß", "ss")
      .replaceAll("karotten", "rüebli")
      .normalize("NFD")
      .replace(/[\u0300-\u036f\s-]/g, "");
  const q = normalize(root.querySelector("input").value),
    f = root.querySelector("select").value;
  root.querySelector(".results").innerHTML =
    [
      ...allRecipes()
        .filter((r) => r.id >= 1000)
        .reverse(),
      ...allRecipes().slice(40, 250),
      ...allRecipes().slice(0, 40),
    ]
      .filter(
        (r) =>
          r.id !== plan[target] &&
          (f === "Alle" ||
            f === r.type ||
            f === category(r) ||
            (f === "Eigene" && r.id >= 1000) ||
            (f === "Favoriten" && rate(r.id) === 1) ||
            (f === "Ausgeschlossen" && rate(r.id) === 5) ||
            (f === "Bis 20 Min." && r.min <= 20)) &&
          normalize(
            [r.title, ...r.items.map((x) => x.name)].join(" "),
          ).includes(q),
      )
      .map((r) => {
        const other = plan.indexOf(r.id);
        return btn(
          (modal.open && lunchTarget !== null
            ? "lunchPick:"
            : target < 0
              ? "detail:"
              : "choose:") + r.id,
          photo(r.id) +
            "<span>" +
            r.title +
            meta(r) +
            (target >= 0 && other >= 0
              ? "<small>Mit " + days[other] + " tauschen</small>"
              : "") +
            "</span>",
          "",
          "result",
        );
      })
      .join("") || "<p>Kein passendes Rezept gefunden.</p>";
}
function show(html) {
  modal.innerHTML = btn("close", icon("close"), "Schliessen", "close") + html;
  modal.setAttribute(
    "aria-label",
    modal.querySelector("h2")?.textContent || "Details",
  );
  if (!modal.open) modal.showModal();
  modal.scrollTop = 0;
}
function dailyMeal() {
  const i = focusDate - week,
    id = plan[i],
    r = recipes[id];
  if (off(focusDate))
    return (
      '<div class="daily-view"><h2>' +
      titleFor(off(focusDate)) +
      "</h2>" +
      dayActions(i) +
      "</div>"
    );
  return `<div class="daily-view">
  <section class="daily-hero">
   ${btn("enlarge:" + id, photo(id), "Foto vergrössern", "zoom")}
   <div class="daily-summary">

    <h2>${r.title}</h2>${meta(r)}
   </div>
   <div class="daily-actions">
    ${btn("cook:" + id, icon("cook") + "Kochen", "Kochmodus", "primary")}
    ${btn("list:" + i, icon("bag"), "Einkauf für " + days[i])}
    ${btn("swap:" + i, icon("swap"), "Rezept tauschen")}
    ${btn("show:" + i, icon("star"), "Rezeptdetails und Bewertung")}
   </div>
  </section>
  ${dayActions(i)}${recipeInstructions(r)}
  ${seasonInfo([id])}
 </div>`;
}
function recipeInstructions(r) {
  const id = r.id;
  return (
    mealTime(r) +
    tips(r) +
    (id === 40
      ? '<p>Mit etwa 450 g gekochten, abgetropften Linsen statt 200 g trockenen dauert der Salat rund 20 Minuten. Pfeffer aus dem Vorrat verwenden.</p><p>Nach dem <a style="text-decoration:underline" target="_blank" rel="noopener noreferrer" href="https://www.dieessperten.at/essperten/header/blog/unser-rezepttipp-des-monats:-suesskartoffel-linsensalat">Rezept von die Essperten</a>.</p>'
      : id === 42
        ? "<p>Etwa 15 Minuten Vorbereitung, den Rest übernimmt der Ofen.</p>"
        : "") +
    '<div class="directions"><section><h3>Zutaten · ' +
    portionLabel() +
    "</h3>" +
    r.items
      .map(
        (x) =>
          '<div class="ingredient">' +
          "<span>" +
          x.name +
          mark(x.name) +
          "</span>" +
          "<b>" +
          x.q +
          " " +
          x.unit +
          "</b></div>",
      )
      .join("") +
    "<p>Aus dem Vorrat nach Bedarf Rapsöl, wenig Salz und Wasser. Bei Konserven gilt das Abtropfgewicht.</p></section><section><h3>Zubereitung</h3><ol>" +
    r.steps.map((s) => "<li>" + s + "</li>").join("") +
    "</ol><p>Für kleine Kinder weich garen, passend klein schneiden und runde Hülsenfrüchte zerdrücken. Am Tisch individuell nachwürzen.</p></section></div>"
  );
}
function detail(id, i) {
  currentRecipe = id;
  currentDay = i;
  const r = recipes[id];
  show(
    (i >= 0
      ? '<div class="detail-date">' +
        icon("calendar") +
        calendarLabel(week + i) +
        "</div>"
      : "") +
      '<div class="recipehead">' +
      photo(id) +
      "<div><h2>" +
      r.title +
      "</h2>" +
      meta(r, false) +
      "</div></div>" +
      (i >= 0
        ? btn(
            "list:" + i,
            icon("bag") + "Einkauf für " + days[i],
            "",
            "primary",
          ) + btn("swap:" + i, icon("swap") + "Rezept tauschen")
        : btn("assign:" + id, "In Wochenplan aufnehmen", "", "primary")) +
      btn("cook:" + id, "Kochmodus", "", "cookbtn") +
      (i >= 0 ? dayActions(i) : "") +
      ratingPanel(id) +
      kidPanel(id) +
      (id >= 1000 ? btn("editrecipe:" + id, "Bearbeiten") : "") +
      recipeInstructions(r),
  );
}
const groups = [
  "Gemüse & Kräuter",
  "Kühlregal & Eier",
  "Fleisch & Fisch",
  "Vorrat & Backwaren",
  "Tiefkühlprodukte",
];
function group(n) {
  if (n.includes("(TK")) return 4;
  if (n === "Kürbiskerne") return 3;
  if (available(n, monthCH) || /Fenchel|Knoblauch/.test(n)) return 0;
  if (/Poulet|Rind|filet|Thon/.test(n)) return 2;
  if (
    /Halloumi|Crème fraîche|Kuchenteig|Käse|käse|Milch|Rahm|rahm|Ricotta|Mozzarella|Feta|Eier$|Joghurt|joghurt|Tofu|Hummus|frisch|Gnocchi/.test(
      n,
    )
  )
    return 1;
  return /Rüebli|Zwiebel|Broccoli|Gurke|Zitrone|Dill|Schnittlauch|Tomaten|Zucchetti|Kartoffeln|kartoffeln|Blattspinat|Kürbis|Peperoni|Champignons|kohl/.test(
    n,
  )
    ? 0
    : 3;
}
let rows = [],
  openOnly = false;
function shopping() {
  const items = new Map(),
    checks = state[week]?.checks || {};
  needs(plan, (name, unit, q, i, id, midday) => {
    if (multi ? !chosenDays.includes(i) : selected !== -1 && selected !== i)
      return;
    const key = i + "-" + id + "-" + (midday ? "L:" : "") + name,
      itemKey = priceKey(name, unit);
    if (!items.has(itemKey))
      items.set(itemKey, { name, unit, parts: [], g: group(name) });
    items.get(itemKey).parts.push({ q, key, done: !!checks[key], i });
  });
  rows = [...items.values()].sort(
    (a, b) => a.g - b.g || a.name.localeCompare(b.name, "de"),
  );
  const total = rows.length + entries().length;
  const done =
    entries().filter(([, x]) => x.done).length +
    rows.filter((x) => x.parts.every((p) => p.done)).length;
  let lastGroup = -1;
  $("aside").innerHTML =
    `<div class="panel"><div class="shophead"><h2>${icon("bag")} ${view ? (done === total ? "Alles eingekauft" : "Noch " + (total - done) + " Artikel") : "Einkaufsliste"}</h2><div class="flex items-center gap-1">${btn("remaining", openOnly ? "Alle" : "Offene", openOnly ? "Alle anzeigen" : "Nur offene Artikel", openOnly ? "active-filter" : "")}${btn("print", icon("print"), "Liste drucken")}</div></div>
 <div class="pills flex items-center">${["Woche", ...days.map((d) => d.slice(0, 2))].map((s, i) => btn("day:" + (i - 1), s, "", i - 1 === selected ? "on" : "")).join("")}</div>
 <div class="summary">${selected < 0 ? "Ganze Woche" : days[selected] + " · " + titleFor(off(week + selected) || plan[selected]) + (off(week + selected) === "away" ? "" : slotNote(week + selected))}</div>
 <div class="progress flex items-center gap-3"><progress value="${done}" max="${total || 1}"></progress>${done} / ${total}</div></div><div class="scroll">${rows
   .map(({ name, unit, parts, g }, idx) => {
     const left = parts.filter((p) => !p.done),
       complete = !left.length;
     if (openOnly && complete) return "";
     const newGroup = g !== lastGroup;
     lastGroup = g;
     return (
       (newGroup ? "<h4>" + groups[g] + "</h4>" : "") +
       `<label><input type="checkbox" data-index="${idx}" ${complete ? "checked" : ""}><span>${name}${mark(name)}${!complete && left.length !== parts.length ? " (Rest)" : ""}</span><b>${(complete ? parts : left).reduce((s, p) => s + p.q, 0)} ${unit}</b></label>`
     );
   })
   .join(
     "",
   )}${openOnly && done === total ? "<p>Alles abgehakt. Über «Alle» kannst du deine Einkäufe prüfen.</p>" : ""}<p>Vorrat prüfen · Rapsöl und Salz</p></div>${view ? "" : btn("tab:2", "Ganze Liste öffnen " + icon("next"), "", "primary")}`;
  document
    .querySelectorAll(".pills button")
    .forEach((el, i) =>
      el.setAttribute("aria-pressed", String(i - 1 === selected)),
    );
  addShoppingUI();
}
function choose(i, id) {
  slotSet(i, null, false, false);
  const next = plan.slice(),
    other = next.indexOf(id);
  if (other >= 0) next[other] = next[i];
  next[i] = id;
  const checks = state[week]?.checks || {};
  for (const k of Object.keys(checks))
    if (!/^\d-\d+-L:/.test(k) && next[+k[0]] !== plan[+k[0]]) delete checks[k];
  focusDate = week + i;
  state[week] = { plan: next, checks };
  save();
  modal.close();
  view = 0;
  render();
  const changed =
    calendarMode === "monthly"
      ? $('[data-a="calendarDay:' + (week + i) + '"]')
      : $('[data-a="show:' + i + '"]');
  changed?.scrollIntoView({ block: "nearest" });
}
modal.addEventListener("click", (event) => {
  if (event.target !== modal) return;
  const box = modal.getBoundingClientRect();
  if (
    event.clientX < box.left ||
    event.clientX > box.right ||
    event.clientY < box.top ||
    event.clientY > box.bottom
  )
    modal.close();
});
document.oninput = (e) => {
  if (e.target.closest(".filters")) results();
};
document.onchange = (e) => {
  if (e.target.id === "jump-date") {
    if (!e.target.value || !e.target.validity.valid) return;
    const day = e.target.valueAsNumber / DAY;
    focusCalendar(day);
    render();
    if (calendarMode === "weekly") jumpToMeal(day - week);
    return;
  }
  if (e.target.matches("[data-extra]")) {
    write("extra")[e.target.dataset.extra].done = e.target.checked;
    save("Einkauf");
    shopping();
    return;
  }
  if (!e.target.matches("[data-index]")) return;
  const box = e.target,
    scroll = $(".scroll").scrollTop,
    idx = box.dataset.index;
  const data = (state[week] ??= { plan, checks: {} });
  for (const p of rows[idx].parts) data.checks[p.key] = box.checked;
  save("Einkauf");
  shopping();
  $(".scroll").scrollTop = scroll;
  $('[data-index="' + idx + '"]')?.focus({ preventScroll: true });
};
document.onclick = (e) => {
  if (e.target.id === "jump-date" && e.target.showPicker) {
    try {
      e.target.showPicker();
      e.preventDefault();
    } catch {}
    return;
  }
  const b = e.target.closest("button");
  if (!b?.dataset.a) return;
  const [action, value] = b.dataset.a.split(":"),
    n = +value;
  if (extraAction(action, n) || moreActions(action, n)) return;
  switch (action) {
    case "github":
      return beginGitHub();
    case "retrySync":
      return reconcile();
    case "family":
      return familyMenu();
    case "create":
      return createFamily();
    case "pair":
      return issueCode();
    case "leave":
      return leaveFamily();
    case "close":
      return modal.close();
    case "show":
      focusDate = week + n;
      if (off(week + n)) return slotPanel(n);
      return detail(plan[n], n);
    case "detail":
      return detail(n, -1);
    case "assign":
      assigning = n;
      return show(
        "<h2>" +
          recipes[n].title +
          "</h2><p>" +
          range() +
          " · Tag auswählen</p>" +
          days
            .map((d, i) =>
              btn("put:" + i, d + " · " + recipes[plan[i]].title, "", "put"),
            )
            .join(""),
      );
    case "put":
      return choose(n, assigning);
    case "swap":
      lunchTarget = null;
      focusDate = week + n;
      target = n;
      show(
        "<h2>" +
          days[n] +
          " tauschen</h2>" +
          btn(
            "slot:" + n,
            icon("calendar") + " Mittag · Resten · Auswärts · Verschieben",
          ) +
          "<p>Ersetzt «" +
          recipes[plan[n]].title +
          "» in dieser Woche.</p>" +
          search(),
      );
      return results();
    case "choose":
      return choose(target, n);
    case "remaining":
      openOnly = !openOnly;
      shopping();
      if (view === 2) $("aside").scrollIntoView({ block: "start" });
      return;
    case "day":
      if (view === 2 && $("aside").getBoundingClientRect().top < 0)
        $("aside").scrollIntoView({ block: "start" });
      return selectDays(n);
    case "print":
      return window.print();
    case "list":
      modal.close();
      multi = false;
      selected = n;
      view = 2;
      break;
    case "tab":
      if (view === 0 && calendarMode === "daily" && n === 2) {
        multi = false;
        selected = focusDate - week;
      }
      view = n;
      break;
    case "daily":
    case "weekly":
    case "monthly":
      calendarMode = action;
      if (
        location.protocol.startsWith("http") &&
        !location.hash &&
        !location.search.includes("state=")
      )
        history.replaceState(null, "", calendarRoutes[action]);
      break;
    case "calendarDay":
      focusCalendar(n);
      render();
      if (off(n)) return slotPanel(n - week);
      return detail(plan[n - week], n - week);
    case "jump":
      focusDate = week + n;
      render();
      if (calendarMode === "daily") return;
      return jumpToMeal(n);
    case "today":
      focusDate = today;
      render();
      return jumpToMeal(today - week);
    case "prev":
    case "next": {
      const delta = action === "prev" ? -1 : 1;
      if (view === 0 && calendarMode === "monthly") moveMonth(delta);
      else
        focusCalendar(
          focusDate + (view === 0 && calendarMode === "daily" ? 1 : 7) * delta,
        );
      break;
    }
    case "now":
      focusCalendar(today);
      if (view === 0 && calendarMode === "weekly") {
        render();
        return jumpToMeal(today - week);
      }
      break;
    case "reset":
      if (!confirm("Diese Woche zurücksetzen und ihre Häkchen entfernen?"))
        return;
      delete state[week];
      save();
      break;
  }
  render();
  window.scrollTo(0, 0);
};
const requestedDate = new URLSearchParams(location.search).get("datum");
if (
  /^\d{4}-\d{2}-\d{2}$/.test(requestedDate) &&
  Number.isFinite(Date.parse(requestedDate))
)
  focusCalendar(Date.parse(requestedDate) / DAY);
modal.addEventListener("close", () => {
  lunchTarget = null;
});
initGestures();
render();

;
// Existing family links still work. New devices use one-time pairing codes.
const endpoint = "https://tischzeit-sync-kb.awareforge34.chatgpt.site/plan";
const same = (a, b) => JSON.stringify(a) === JSON.stringify(b);
let familyKey = "",
  revision = 0,
  baseline = {},
  busy = false,
  dirty = false,
  creating = false;
try {
  familyKey = localStorage.tischzeitFamily || "";
} catch {}
const invite = location.hash.match(/^#familie=([a-f0-9]{64})$/)?.[1];
if (invite) familyKey = invite;

function status(message) {
  const normal = message === "Synchronisiert";
  const familyLabel = message ? "Familienplan · " + message : "Familienplan";
  if (!$("#sharing button"))
    $("#sharing").innerHTML = btn("family", icon("people"), "Familienplan");
  const trigger = $("#sharing button");
  trigger.title = familyLabel;
  trigger.setAttribute("aria-label", familyLabel);
  trigger.classList.toggle("connected", normal);
  $("#connection").textContent =
    normal || message === "Speichert …" ? "" : message;
  const notice = $("#pendingPlan p");
  if (notice)
    notice.textContent =
      message === "Lädt …"
        ? "Der Familienplan wird geladen …"
        : message +
          ". Auf diesem Gerät ist noch keine Offline-Kopie verfügbar. Sobald die Verbindung steht, erscheint dein Kalender automatisch.";
  if (!familyKey) {
    $("footer").textContent =
      "Tischzeit · Änderungen bleiben in diesem Browser.";
    return;
  }
  $("footer").textContent =
    "Tischzeit · Verbundene Geräte teilen Plan und Einkaufsliste.";
}
function awaitFamily() {
  const main = $("main");
  main.inert = false;
  $("nav").inert = true;
  main.innerHTML =
    '<section class="daily-hero" id="pendingPlan"><h1>Kalender</h1><p role="status">Der Familienplan wird geladen …</p>' +
    btn("retrySync", "Erneut versuchen", "", "primary") +
    btn("family", "Familienplan öffnen") +
    "</section>";
}
function remember() {
  try {
    localStorage.tischzeitFamily = familyKey;
  } catch {}
}
function familyMenu() {
  if (creating && !revision) return;
  if (!familyKey) {
    show(
      "<h2>Familienplan</h2><p>Auf dem ersten Gerät startest du den Familienplan mit deinen aktuellen Wochen und Einkaufslisten. Der lokale Stand bleibt separat erhalten.</p>" +
        btn("create", "Familienplan starten", "", "primary") +
        btn("loginKey", "Mit Passkey anmelden") +
        githubButton() +
        "<h3>Schon einen Familienplan?</h3><p>Öffne auf dem verbundenen Gerät «Familienplan» und wähle «Gerät hinzufügen».</p>" +
        '<form id="pairing"><label for="paircode">Einmalcode</label><input id="paircode" type="text" autocomplete="one-time-code" autocapitalize="characters" spellcheck="false" maxlength="16" placeholder="XXXXX XXXXX" required><button class="primary" type="submit">Gerät verbinden</button><p role="alert"></p></form>',
    );
    $("#pairing").onsubmit = joinDevice;
    return;
  }
  show(
    '<section id="devicePanel"><h2>Familienplan</h2>' +
      (revision
        ? "<p>Verbinde weitere Geräte einmalig per Code. Sie können den Wochenplan und die Einkaufsliste lesen und bearbeiten.</p>" +
          btn("registerKey", "Persönlichen Passkey erstellen") +
          btn("pair", "Gerät hinzufügen", "", "primary") +
          '<div id="pairResult" role="status"></div>'
        : "<p>Verbindung wird hergestellt. Prüfe bei Problemen die Internetverbindung.</p>") +
      githubButton() +
      btn("leave", "Auf diesem Gerät zum lokalen Plan wechseln") +
      "</section>",
  );
}
async function issueCode() {
  const area = $("#pairResult"),
    button = $('[data-a="pair"]');
  if (!area || button.disabled) return;
  button.disabled = true;
  area.textContent = "Code wird erstellt …";
  try {
    const { code, expires } = await request({ action: "pair" });
    if (!/^[A-HJ-NP-Z2-9]{10}$/.test(code) || !expires) throw Error();
    area.innerHTML =
      '<output id="pairDisplay"></output><p>Gib diesen Code auf dem anderen Gerät unter «Familienplan» ein. Nur einmal verwendbar und 10 Minuten gültig. Ein neuer Code ersetzt den bisherigen.</p>';
    area.querySelector("output").textContent =
      code.slice(0, 5) + " " + code.slice(5);
    button.textContent = "Neuen Code erstellen";
    const output = area.querySelector("output");
    setTimeout(() => {
      if (output.isConnected)
        area.textContent = "Code abgelaufen. Bitte einen neuen erstellen.";
    }, 600000);
  } catch {
    area.textContent =
      "Code konnte nicht erstellt werden. Bitte erneut versuchen.";
  } finally {
    button.disabled = false;
  }
}
function deviceKey() {
  return Array.from(crypto.getRandomValues(new Uint8Array(32)), (v) =>
    v.toString(16).padStart(2, "0"),
  ).join("");
}
async function joinDevice(event) {
  event.preventDefault();
  const form = event.currentTarget,
    button = form.querySelector("button"),
    note = form.querySelector("p");
  if (button.disabled || familyKey || creating) return;
  const code = form
    .querySelector("input")
    .value.toUpperCase()
    .replace(/[\s-]/g, "");
  if (!/^[A-HJ-NP-Z2-9]{10}$/.test(code)) {
    note.textContent = "Bitte alle zehn Zeichen eingeben.";
    return;
  }
  const key = deviceKey();
  button.disabled = true;
  note.textContent = "Verbindung wird hergestellt …";
  creating = true;
  try {
    const answer = await request({ action: "join", code }, key);
    if (!answer.joined) throw Error();
    familyKey = key;
    remember();
    modal.close();
    awaitFamily();
    status("Lädt …");
  } catch {
    note.textContent =
      "Verbindung fehlgeschlagen. Prüfe Internet und Code. Bei abgelaufenem oder bereits verwendetem Code bitte einen neuen erstellen.";
  } finally {
    creating = false;
    button.disabled = false;
  }
  if (familyKey) reconcile();
}
function leaveFamily() {
  if (dirty || creating)
    return alert("Bitte warte, bis deine Änderungen gespeichert sind.");
  try {
    localStorage.removeItem(cacheKey());
    localStorage.removeItem("tischzeitFamily");
  } catch {}
  location.replace(location.pathname + "?lokal");
}
async function request(payload, key = familyKey) {
  const result = await fetch(endpoint, {
    method: "POST",
    body: JSON.stringify({ key, ...payload }),
    credentials: "omit",
    cache: "no-store",
    referrerPolicy: "no-referrer",
    signal: AbortSignal.timeout(25000),
  });
  if (!result.ok && result.status !== 409) throw new Error("sync");
  const answer = await result.json();
  if (payload.action) return answer;
  if (!Number.isSafeInteger(answer.version) || answer.version < 1)
    throw new Error("version");
  return answer;
}
async function createFamily() {
  if (creating || familyKey) return;
  creating = true;
  familyKey = deviceKey();
  modal.close();
  $("main").inert = true;
  status("Familienplan wird erstellt …");
  try {
    const result = await request({ version: 0, data: state });
    if (result.data) throw new Error();
    revision = result.version;
    baseline = structuredClone(state);
    remember();
    persist();
    status("Synchronisiert");
    familyMenu();
    issueCode();
  } catch {
    familyKey = "";
    status(
      "Erstellen fehlgeschlagen. Dein Plan bleibt lokal. Bitte erneut versuchen.",
    );
  } finally {
    creating = false;
    $("main").inert = false;
  }
}
// Reapply independent edits after another device won the version check.
function merge(before, mine, remote) {
  const output = structuredClone(remote);
  for (const w of new Set([...Object.keys(before), ...Object.keys(mine)])) {
    if (w === "meta") {
      const fields = new Set([
        ...Object.keys(before.meta || {}),
        ...Object.keys(mine.meta || {}),
      ]);
      for (const field of fields) {
        const prev = before.meta?.[field] || {},
          local = mine.meta?.[field] || {};
        const dest = ((output.meta ??= {})[field] ??= {});
        for (const k of new Set([
          ...Object.keys(prev),
          ...Object.keys(local),
        ])) {
          if (!same(prev[k], local[k])) {
            if (local[k] === undefined) delete dest[k];
            else dest[k] = structuredClone(local[k]);
          }
        }
      }
      continue;
    }
    const a = before[w],
      b = mine[w],
      c = remote[w];
    if (same(a, b)) continue;
    if (same(a, c)) {
      if (b) output[w] = structuredClone(b);
      else delete output[w];
      continue;
    }
    if (!b) {
      delete output[w];
      continue;
    }
    const start = weekDefaults(+w, before.meta?.ratings);
    const old = a?.plan || start;
    const next = (c?.plan || start).slice();
    b.plan.forEach((id, i) => {
      if (id !== old[i]) next[i] = id;
    });
    if (new Set(next).size !== 7) return null;
    const checks = { ...c?.checks };
    for (const k of Object.keys(b.checks))
      if (b.checks[k] !== a?.checks[k]) checks[k] = b.checks[k];
    for (const k of Object.keys(checks))
      if (
        !/^\d-\d+-L:/.test(k) &&
        !k.startsWith(k[0] + "-" + next[+k[0]] + "-")
      )
        delete checks[k];
    output[w] = { plan: next, checks };
  }
  return output;
}
function refreshFamily() {
  const scroll = $(".scroll")?.scrollTop || 0;
  const query = $("main .filters input")?.value,
    filter = $("main .filters select")?.value;
  if (
    modal.open &&
    !modal.querySelector("form,#devicePanel,.cook") &&
    !modal.querySelector("#clocks")
  )
    modal.close();
  if (view === 1 && modal.open) {
    recipes = Object.fromEntries(
      [
        ...seasonalRecipes(monthCH),
        ...Object.values(pref("custom")).map(customRecipe),
      ].map((r) => [r.id, scaled(r)]),
    );
    plan = state[week]?.plan || base;
    return;
  }
  render();
  if (view === 1 && query !== undefined) {
    $("main .filters input").value = query;
    $("main .filters select").value = filter;
    results();
  }
  if ($(".scroll")) $(".scroll").scrollTop = scroll;
}
function cacheKey() {
  return "tischzeitOffline:" + familyKey;
}
function persist() {
  if (!familyKey || !revision) return false;
  try {
    localStorage.setItem(
      cacheKey(),
      JSON.stringify({ revision, baseline, changes: dirty ? state : null }),
    );
    return true;
  } catch {
    status("Speicher voll · bitte online bleiben");
    return false;
  }
}
function restore() {
  try {
    const saved = JSON.parse(localStorage.getItem(cacheKey()));
    if (!saved?.revision) return false;
    revision = saved.revision;
    baseline = saved.baseline;
    dirty = !!saved.changes;
    state = saved.changes || structuredClone(baseline);
    historyInit();
    render();
    return true;
  } catch {
    return false;
  }
}
async function reconcile() {
  if (!familyKey || busy || creating) return;
  if (!navigator.onLine) {
    status(dirty ? "Offline · lokal vorgemerkt" : "Offline");
    return;
  }
  busy = true;
  const writing = dirty;
  const sent = writing ? structuredClone(state) : undefined;
  let retry = false;
  try {
    const answer = await request({ version: revision, data: sent });
    if (answer.data) {
      const combined = dirty
        ? merge(baseline, state, answer.data)
        : answer.data;
      if (!combined) {
        if (
          !confirm(
            "Zwei Pläne widersprechen sich. Deinen Plan für die betroffenen Wochen behalten? Abbrechen übernimmt diese Wochen vom Server.",
          )
        ) {
          for (const w of Object.keys(state))
            if (
              w !== "meta" &&
              !same(state[w], baseline[w]) &&
              !same(answer.data[w], baseline[w])
            )
              state[w] = answer.data[w];
        } else {
          for (const w of Object.keys(state))
            if (
              w !== "meta" &&
              !same(state[w], baseline[w]) &&
              !same(answer.data[w], baseline[w])
            )
              baseline[w] = answer.data[w];
        }
      }
      state = combined || merge(baseline, state, answer.data) || answer.data;
      baseline = structuredClone(answer.data);
      dirty = !same(state, baseline);

      if (!revision) {
        remember();
        $("main").inert = false;
        $("nav").inert = false;
        if (invite) history.replaceState(null, "", location.pathname);
      }
      lastSaved = structuredClone(state);
      refreshFamily();
    } else if (writing) {
      baseline = sent;
      dirty = !same(sent, state);
    }
    revision = answer.version;
    retry = dirty;
    if (persist()) status(dirty ? "Speichert …" : "Synchronisiert");
  } catch {
    status(
      dirty
        ? persist()
          ? "Offline · lokal vorgemerkt"
          : "Nicht gespeichert · offen lassen"
        : revision
          ? "Verbindung unterbrochen · Neuer Versuch folgt"
          : "Verbindung fehlgeschlagen · Link und Internet prüfen",
    );
  } finally {
    busy = false;
    if (retry) setTimeout(reconcile, 100);
  }
}
window.familySync = {
  save() {
    if (!familyKey) return false;
    dirty = true;
    if (persist())
      status(navigator.onLine ? "Speichert …" : "Offline · lokal vorgemerkt");
    reconcile();
    return true;
  },
};
if (new URLSearchParams(location.search).has("state")) {
  finishGitHub();
} else if (familyKey) {
  if (!restore()) {
    awaitFamily();
    status("Lädt …");
  } else status(dirty ? "Lokal vorgemerkt" : "Gespeicherter Stand");
  reconcile();
} else status("");
setInterval(() => {
  if (!document.hidden || dirty) reconcile();
}, 5000);
addEventListener("focus", reconcile);
addEventListener("online", reconcile);
addEventListener("hashchange", () => location.reload());
addEventListener("beforeunload", (event) => {
  if ((dirty && !persist()) || creating) {
    event.preventDefault();
    event.returnValue = true;
  }
});

function githubButton() {
  return btn("github", "Mit GitHub anmelden · kebohn", "", "github");
}
function githubURL() {
  return "https://kebohn.github.io/recipe-planer/";
}
async function beginGitHub() {
  if (dirty || creating || (familyKey && !revision))
    return alert("Bitte warte, bis dein Plan synchronisiert ist.");
  const button = $('[data-a="github"]');
  button.disabled = true;
  button.textContent = "GitHub wird vorbereitet …";
  try {
    const key = familyKey || deviceKey();
    const { client, linked } = await request(
      { action: "github", step: "start" },
      key,
    );
    if (!linked) {
      const which = familyKey
        ? "den aktuell verbundenen Familienplan"
        : "den lokalen Plan dieses Browsers";
      if (
        !confirm(
          "Du verknüpfst " +
            which +
            " mit kebohn. Falls dein Familienplan auf einem anderen Gerät liegt, brich ab und starte dort. " +
            (!client
              ? "GitHub bittet dich einmalig, eine private App ohne zusätzliche Repository-Berechtigungen zu erstellen. "
              : "") +
            "Fortfahren?",
        )
      )
        return;
    }
    const flow = {
      key,
      state: deviceKey(),
      started: Date.now(),
      bind: !linked,
      local: !familyKey,
    };
    if (client) return await authorizeGitHub(client, flow);
    sessionStorage.tischzeitLogin = JSON.stringify({ ...flow, register: true });
    const form = document.createElement("form");
    form.method = "post";
    form.action = "https://github.com/settings/apps/new?state=" + flow.state;
    const manifest = document.createElement("input");
    manifest.type = "hidden";
    manifest.name = "manifest";
    manifest.value = JSON.stringify({
      name: "Tischzeit-kebohn-" + flow.state.slice(0, 6),
      url: githubURL(),
      redirect_url: githubURL(),
      callback_urls: [githubURL()],
      public: false,
      // GitHub requires hook_attributes.url when the object is present,
      // including when deliveries are disabled.
      hook_attributes: { url: endpoint, active: false },
      default_permissions: {},
      default_events: [],
    });
    form.append(manifest);
    document.body.append(form);
    form.submit();
  } catch {
    alert(
      "GitHub konnte nicht gestartet werden. Prüfe Verbindung und Browserspeicher.",
    );
  } finally {
    button.disabled = false;
    button.textContent = "Mit GitHub anmelden · kebohn";
  }
}
async function authorizeGitHub(client, flow) {
  const verifier = deviceKey();
  const challenge = await crypto.subtle.digest(
    "SHA-256",
    new TextEncoder().encode(verifier),
  );
  const state = deviceKey();
  sessionStorage.tischzeitLogin = JSON.stringify({
    ...flow,
    register: false,
    state,
    verifier,
  });
  const query = new URLSearchParams({
    client_id: client,
    redirect_uri: githubURL(),
    login: "kebohn",
    state,
    code_challenge_method: "S256",
    code_challenge: btoa(String.fromCharCode(...new Uint8Array(challenge)))
      .replaceAll("+", "-")
      .replaceAll("/", "_")
      .replace(/=+$/, ""),
  });
  location.assign("https://github.com/login/oauth/authorize?" + query);
}
async function finishGitHub() {
  const params = new URLSearchParams(location.search);
  history.replaceState(null, "", location.pathname);
  creating = true;
  $("main").inert = true;
  status("GitHub-Anmeldung wird geprüft …");
  try {
    const flow = JSON.parse(sessionStorage.tischzeitLogin || "null");
    sessionStorage.removeItem("tischzeitLogin");
    const code = params.get("code");
    if (
      !flow ||
      !code ||
      flow.state !== params.get("state") ||
      Date.now() - flow.started > 900000
    )
      throw Error();
    if (flow.register) {
      const { client } = await request(
        { action: "github", step: "register", code },
        flow.key,
      );
      if (!client) throw Error();
      return await authorizeGitHub(client, flow);
    }
    const answer = await request(
      {
        action: "github",
        step: "login",
        code,
        verifier: flow.verifier,
        bind: flow.bind,
        data: flow.bind && flow.local ? state : undefined,
      },
      flow.key,
    );
    if (!/^[a-f0-9]{64}$/.test(answer.deviceKey)) throw Error();
    localStorage.tischzeitFamily = answer.deviceKey;
    location.replace(location.pathname);
  } catch {
    creating = false;
    $("main").inert = false;
    status("GitHub-Anmeldung fehlgeschlagen oder abgebrochen.");
    if (familyKey) reconcile();
    show(
      "<h2>Anmeldung fehlgeschlagen</h2><p>Verwende das GitHub-Konto kebohn und bleibe im selben Browserfenster. Du kannst es unter «Familienplan» erneut versuchen.</p>",
    );
  }
}

// The direct sign-in page loads the current bundle even from a legacy PWA.
// Registration still requires the user's explicit click and confirmation.
if (location.pathname.endsWith("/anmelden.html") && !creating && !invite) {
  history.replaceState(null, "", "./");
  familyMenu();
}
