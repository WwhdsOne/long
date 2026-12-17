/*eslint-disable block-scoped-var, id-length, no-control-regex, no-magic-numbers, no-mixed-operators, no-prototype-builtins, no-redeclare, no-shadow, no-var, sort-vars, default-case, jsdoc/require-param*/
import $protobuf from "protobufjs/minimal.js";

// Common aliases
const $Reader = $protobuf.Reader, $Writer = $protobuf.Writer, $util = $protobuf.util;
const $Object = $util.global.Object, $undefined = $util.global.undefined, $Error = $util.global.Error, $RangeError = $util.global.RangeError, $TypeError = $util.global.TypeError, $String = $util.global.String, $Number = $util.global.Number, $parseInt = $util.global.parseInt, $BigInt = $util.global.BigInt, $Array = $util.global.Array, $Boolean = $util.global.Boolean, $isFinite = $util.global.isFinite;

// Exported root namespace
const $root = $protobuf.roots["default"] || ($protobuf.roots["default"] = {});

export const realtime = $root.realtime = (() => {

    /**
     * Namespace realtime.
     * @exports realtime
     * @namespace
     */
    const realtime = {};

    realtime.ClickRequest = (function() {

        /**
         * Properties of a ClickRequest.
         * @typedef {Object} realtime.ClickRequest.$Properties
         * @property {string|null} [slug] ClickRequest slug
         * @property {number|Long|null} [comboCount] ClickRequest comboCount
         * @property {number|null} [slotPlusOne] ClickRequest slotPlusOne
         * @property {string|null} [commandId] ClickRequest commandId
         * @property {string|null} [bossId] ClickRequest bossId
         * @property {string|null} [roomId] ClickRequest roomId
         * @property {string|null} [sessionId] ClickRequest sessionId
         * @property {Array.<Uint8Array>} [$unknowns] Unknown fields preserved while decoding when enabled
         */

        /**
         * Properties of a ClickRequest.
         * @memberof realtime
         * @interface IClickRequest
         * @augments realtime.ClickRequest.$Properties
         * @deprecated Use realtime.ClickRequest.$Properties instead.
         */

        /**
         * Shape of a ClickRequest.
         * @typedef {realtime.ClickRequest.$Properties} realtime.ClickRequest.$Shape
         */

        /**
         * Constructs a new ClickRequest.
         * @memberof realtime
         * @classdesc Represents a ClickRequest.
         * @constructor
         * @param {realtime.ClickRequest.$Properties=} [properties] Properties to set
         * @property {Array.<Uint8Array>} [$unknowns] Unknown fields preserved while decoding when enabled
         */
        const ClickRequest = function (properties) {
            if (properties)
                for (let keys = $Object.keys(properties), i = 0; i < keys.length; ++i)
                    if (properties[keys[i]] != null && keys[i] !== "__proto__")
                        this[keys[i]] = properties[keys[i]];
        };

        /**
         * ClickRequest slug.
         * @member {string} slug
         * @memberof realtime.ClickRequest
         * @instance
         */
        ClickRequest.prototype.slug = "";

        /**
         * ClickRequest comboCount.
         * @member {number|Long} comboCount
         * @memberof realtime.ClickRequest
         * @instance
         */
        ClickRequest.prototype.comboCount = $util.Long ? $util.Long.fromBits(0,0,false) : 0;

        /**
         * ClickRequest slotPlusOne.
         * @member {number} slotPlusOne
         * @memberof realtime.ClickRequest
         * @instance
         */
        ClickRequest.prototype.slotPlusOne = 0;

        /**
         * ClickRequest commandId.
         * @member {string} commandId
         * @memberof realtime.ClickRequest
         * @instance
         */
        ClickRequest.prototype.commandId = "";

        /**
         * ClickRequest bossId.
         * @member {string} bossId
         * @memberof realtime.ClickRequest
         * @instance
         */
        ClickRequest.prototype.bossId = "";

        /**
         * ClickRequest roomId.
         * @member {string} roomId
         * @memberof realtime.ClickRequest
         * @instance
         */
        ClickRequest.prototype.roomId = "";

        /**
         * ClickRequest sessionId.
         * @member {string} sessionId
         * @memberof realtime.ClickRequest
         * @instance
         */
        ClickRequest.prototype.sessionId = "";

        /**
         * Creates a new ClickRequest instance using the specified properties.
         * @function create
         * @memberof realtime.ClickRequest
         * @static
         * @param {realtime.ClickRequest.$Properties=} [properties] Properties to set
         * @returns {realtime.ClickRequest} ClickRequest instance
         * @type {{
         *   (properties: realtime.ClickRequest.$Shape): realtime.ClickRequest & realtime.ClickRequest.$Shape;
         *   (properties?: realtime.ClickRequest.$Properties): realtime.ClickRequest;
         * }}
         */
        ClickRequest.create = function(properties) {
            return new ClickRequest(properties);
        };

        /**
         * Encodes the specified ClickRequest message. Does not implicitly {@link realtime.ClickRequest.verify|verify} messages.
         * @function encode
         * @memberof realtime.ClickRequest
         * @static
         * @param {realtime.ClickRequest.$Properties} message ClickRequest message or plain object to encode
         * @param {$protobuf.Writer} [writer] Writer to encode to
         * @returns {$protobuf.Writer} Writer
         */
        ClickRequest.encode = function (message, writer, _depth) {
            if (!writer)
                writer = $Writer.create();
            if (_depth === $undefined)
                _depth = 0;
            if (_depth > $util.recursionLimit)
                throw $Error("max depth exceeded");
            if (message.slug != null && $Object.hasOwnProperty.call(message, "slug") && message.slug !== "")
                writer.uint32(/* id 1, wireType 2 =*/10).string(message.slug);
            if (message.comboCount != null && $Object.hasOwnProperty.call(message, "comboCount") && (typeof message.comboCount === "object" ? message.comboCount.low || message.comboCount.high : message.comboCount !== 0))
                writer.uint32(/* id 2, wireType 0 =*/16).int64(message.comboCount);
            if (message.slotPlusOne != null && $Object.hasOwnProperty.call(message, "slotPlusOne") && message.slotPlusOne !== 0)
                writer.uint32(/* id 3, wireType 0 =*/24).uint32(message.slotPlusOne);
            if (message.commandId != null && $Object.hasOwnProperty.call(message, "commandId") && message.commandId !== "")
                writer.uint32(/* id 4, wireType 2 =*/34).string(message.commandId);
            if (message.bossId != null && $Object.hasOwnProperty.call(message, "bossId") && message.bossId !== "")
                writer.uint32(/* id 5, wireType 2 =*/42).string(message.bossId);
            if (message.roomId != null && $Object.hasOwnProperty.call(message, "roomId") && message.roomId !== "")
                writer.uint32(/* id 6, wireType 2 =*/50).string(message.roomId);
            if (message.sessionId != null && $Object.hasOwnProperty.call(message, "sessionId") && message.sessionId !== "")
                writer.uint32(/* id 7, wireType 2 =*/58).string(message.sessionId);
            if (message.$unknowns != null && $Object.hasOwnProperty.call(message, "$unknowns"))
                for (let i = 0; i < message.$unknowns.length; ++i)
                    writer.raw(message.$unknowns[i]);
            return writer;
        };

        /**
         * Encodes the specified ClickRequest message, length delimited. Does not implicitly {@link realtime.ClickRequest.verify|verify} messages.
         * @function encodeDelimited
         * @memberof realtime.ClickRequest
         * @static
         * @param {realtime.ClickRequest.$Properties} message ClickRequest message or plain object to encode
         * @param {$protobuf.Writer} [writer] Writer to encode to
         * @returns {$protobuf.Writer} Writer
         */
        ClickRequest.encodeDelimited = function(message, writer) {
            return this.encode(message, (writer || $Writer.create()).fork()).ldelim();
        };

        /**
         * Decodes a ClickRequest message from the specified reader or buffer.
         * @function decode
         * @memberof realtime.ClickRequest
         * @static
         * @param {$protobuf.Reader|Uint8Array} reader Reader or buffer to decode from
         * @param {number} [length] Message length if known beforehand
         * @returns {realtime.ClickRequest & realtime.ClickRequest.$Shape} ClickRequest
         * @throws {Error} If the payload is not a reader or valid buffer
         * @throws {$protobuf.util.ProtocolError} If required fields are missing
         */
        ClickRequest.decode = function (reader, length, _end, _depth, _target) {
            if (!(reader instanceof $Reader))
                reader = $Reader.create(reader);
            if (_depth === $undefined)
                _depth = 0;
            if (_depth > $Reader.recursionLimit)
                throw $Error("max depth exceeded");
            let end, message, value;
            if (length === $undefined)
                end = reader.len;
            else {
                end = reader.pos + length;
                if (end > reader.len)
                    throw $RangeError("index out of range");
                length = reader.len;
                reader.len = end;
            }
            message = _target || new $root.realtime.ClickRequest();
            while (reader.pos < end) {
                let start = reader.pos;
                let tag = reader.tag();
                if (tag === _end) {
                    _end = $undefined;
                    break;
                }
                let wireType = tag & 7;
                switch (tag >>>= 3) {
                case 1: {
                        if (wireType !== 2)
                            break;
                        if ((value = reader.stringVerify()).length)
                            message.slug = value;
                        else
                            delete message.slug;
                        continue;
                    }
                case 2: {
                        if (wireType !== 0)
                            break;
                        if (typeof (value = reader.int64()) === "object" ? value.low || value.high : value !== 0)
                            message.comboCount = value;
                        else
                            delete message.comboCount;
                        continue;
                    }
                case 3: {
                        if (wireType !== 0)
                            break;
                        if (value = reader.uint32())
                            message.slotPlusOne = value;
                        else
                            delete message.slotPlusOne;
                        continue;
                    }
                case 4: {
                        if (wireType !== 2)
                            break;
                        if ((value = reader.stringVerify()).length)
                            message.commandId = value;
                        else
                            delete message.commandId;
                        continue;
                    }
                case 5: {
                        if (wireType !== 2)
                            break;
                        if ((value = reader.stringVerify()).length)
                            message.bossId = value;
                        else
                            delete message.bossId;
                        continue;
                    }
                case 6: {
                        if (wireType !== 2)
                            break;
                        if ((value = reader.stringVerify()).length)
                            message.roomId = value;
                        else
                            delete message.roomId;
                        continue;
                    }
                case 7: {
                        if (wireType !== 2)
                            break;
                        if ((value = reader.stringVerify()).length)
                            message.sessionId = value;
                        else
                            delete message.sessionId;
                        continue;
                    }
                }
                reader.skipType(wireType, _depth, tag);
                if (!reader.discardUnknown) {
                    $util.makeProp(message, "$unknowns", false);
                    (message.$unknowns || (message.$unknowns = [])).push(reader.raw(start, reader.pos));
                }
            }
            if (length !== $undefined) {
                if (reader.pos !== end)
                    throw $RangeError("index out of range");
                reader.len = length;
            }
            if (_end !== $undefined)
                throw $Error("missing end group");
            return message;
        };

        /**
         * Decodes a ClickRequest message from the specified reader or buffer, length delimited.
         * @function decodeDelimited
         * @memberof realtime.ClickRequest
         * @static
         * @param {$protobuf.Reader|Uint8Array} reader Reader or buffer to decode from
         * @returns {realtime.ClickRequest & realtime.ClickRequest.$Shape} ClickRequest
         * @throws {Error} If the payload is not a reader or valid buffer
         * @throws {$protobuf.util.ProtocolError} If required fields are missing
         */
        ClickRequest.decodeDelimited = function(reader) {
            if (!(reader instanceof $Reader))
                reader = new $Reader(reader);
            return this.decode(reader, reader.size());
        };

        /**
         * Verifies a ClickRequest message.
         * @function verify
         * @memberof realtime.ClickRequest
         * @static
         * @param {Object.<string,*>} message Plain object to verify
         * @returns {string|null} `null` if valid, otherwise the reason why it is not
         */
        ClickRequest.verify = function (message, _depth) {
            if (typeof message !== "object" || message === null)
                return "object expected";
            if (_depth === $undefined)
                _depth = 0;
            if (_depth > $util.recursionLimit)
                return "max depth exceeded";
            if (message.slug != null && $Object.hasOwnProperty.call(message, "slug"))
                if (!$util.isString(message.slug))
                    return "slug: string expected";
            if (message.comboCount != null && $Object.hasOwnProperty.call(message, "comboCount"))
                if (!$util.isInteger(message.comboCount) && !(message.comboCount && $util.isInteger(message.comboCount.low) && $util.isInteger(message.comboCount.high)))
                    return "comboCount: integer|Long expected";
            if (message.slotPlusOne != null && $Object.hasOwnProperty.call(message, "slotPlusOne"))
                if (!$util.isInteger(message.slotPlusOne))
                    return "slotPlusOne: integer expected";
            if (message.commandId != null && $Object.hasOwnProperty.call(message, "commandId"))
                if (!$util.isString(message.commandId))
                    return "commandId: string expected";
            if (message.bossId != null && $Object.hasOwnProperty.call(message, "bossId"))
                if (!$util.isString(message.bossId))
                    return "bossId: string expected";
            if (message.roomId != null && $Object.hasOwnProperty.call(message, "roomId"))
                if (!$util.isString(message.roomId))
                    return "roomId: string expected";
            if (message.sessionId != null && $Object.hasOwnProperty.call(message, "sessionId"))
                if (!$util.isString(message.sessionId))
                    return "sessionId: string expected";
            return null;
        };

        /**
         * Creates a ClickRequest message from a plain object. Also converts values to their respective internal types.
         * @function fromObject
         * @memberof realtime.ClickRequest
         * @static
         * @param {Object.<string,*>} object Plain object
         * @returns {realtime.ClickRequest} ClickRequest
         */
        ClickRequest.fromObject = function (object, _depth) {
            if (object instanceof $root.realtime.ClickRequest)
                return object;
            if (!$util.isObject(object))
                throw $TypeError(".realtime.ClickRequest: object expected");
            if (_depth === $undefined)
                _depth = 0;
            if (_depth > $util.recursionLimit)
                throw $Error("max depth exceeded");
            let message = new $root.realtime.ClickRequest();
            if (object.slug != null)
                if (typeof object.slug !== "string" || object.slug.length)
                    message.slug = $String(object.slug);
            if (object.comboCount != null)
                if (typeof object.comboCount === "object" ? object.comboCount.low || object.comboCount.high : $Number(object.comboCount) !== 0)
                    if ($util.Long)
                        message.comboCount = $util.Long.fromValue(object.comboCount, false);
                    else if (typeof object.comboCount === "string")
                        message.comboCount = $parseInt(object.comboCount, 10);
                    else if (typeof object.comboCount === "number")
                        message.comboCount = object.comboCount;
                    else if (typeof object.comboCount === "object")
                        message.comboCount = new $util.LongBits(object.comboCount.low >>> 0, object.comboCount.high >>> 0).toNumber();
            if (object.slotPlusOne != null)
                if ($Number(object.slotPlusOne) !== 0)
                    message.slotPlusOne = object.slotPlusOne >>> 0;
            if (object.commandId != null)
                if (typeof object.commandId !== "string" || object.commandId.length)
                    message.commandId = $String(object.commandId);
            if (object.bossId != null)
                if (typeof object.bossId !== "string" || object.bossId.length)
                    message.bossId = $String(object.bossId);
            if (object.roomId != null)
                if (typeof object.roomId !== "string" || object.roomId.length)
                    message.roomId = $String(object.roomId);
            if (object.sessionId != null)
                if (typeof object.sessionId !== "string" || object.sessionId.length)
                    message.sessionId = $String(object.sessionId);
            return message;
        };

        /**
         * Creates a plain object from a ClickRequest message. Also converts values to other types if specified.
         * @function toObject
         * @memberof realtime.ClickRequest
         * @static
         * @param {realtime.ClickRequest} message ClickRequest
         * @param {$protobuf.IConversionOptions} [options] Conversion options
         * @returns {Object.<string,*>} Plain object
         */
        ClickRequest.toObject = function (message, options, _depth) {
            if (!options)
                options = {};
            if (_depth === $undefined)
                _depth = 0;
            if (_depth > $util.recursionLimit)
                throw $Error("max depth exceeded");
            let object = {};
            if (options.defaults) {
                object.slug = "";
                if ($util.Long) {
                    let long = new $util.Long(0, 0, false);
                    object.comboCount = options.longs === $String ? long.toString() : options.longs === $Number ? long.toNumber() : typeof $BigInt !== "undefined" && options.longs === $BigInt ? long.toBigInt() : long;
                } else
                    object.comboCount = options.longs === $String ? "0" : typeof $BigInt !== "undefined" && options.longs === $BigInt ? $BigInt("0") : 0;
                object.slotPlusOne = 0;
                object.commandId = "";
                object.bossId = "";
                object.roomId = "";
                object.sessionId = "";
            }
            if (message.slug != null && $Object.hasOwnProperty.call(message, "slug"))
                object.slug = message.slug;
            if (message.comboCount != null && $Object.hasOwnProperty.call(message, "comboCount"))
                if (typeof $BigInt !== "undefined" && options.longs === $BigInt)
                    object.comboCount = typeof message.comboCount === "number" ? $BigInt(message.comboCount) : $util.Long.fromBits(message.comboCount.low >>> 0, message.comboCount.high >>> 0, false).toBigInt();
                else if (typeof message.comboCount === "number")
                    object.comboCount = options.longs === $String ? $String(message.comboCount) : message.comboCount;
                else
                    object.comboCount = options.longs === $String ? $util.Long.prototype.toString.call(message.comboCount) : options.longs === $Number ? new $util.LongBits(message.comboCount.low >>> 0, message.comboCount.high >>> 0).toNumber() : message.comboCount;
            if (message.slotPlusOne != null && $Object.hasOwnProperty.call(message, "slotPlusOne"))
                object.slotPlusOne = message.slotPlusOne;
            if (message.commandId != null && $Object.hasOwnProperty.call(message, "commandId"))
                object.commandId = message.commandId;
            if (message.bossId != null && $Object.hasOwnProperty.call(message, "bossId"))
                object.bossId = message.bossId;
            if (message.roomId != null && $Object.hasOwnProperty.call(message, "roomId"))
                object.roomId = message.roomId;
            if (message.sessionId != null && $Object.hasOwnProperty.call(message, "sessionId"))
                object.sessionId = message.sessionId;
            return object;
        };

        /**
         * Converts this ClickRequest to JSON.
         * @function toJSON
         * @memberof realtime.ClickRequest
         * @instance
         * @returns {Object.<string,*>} JSON object
         */
        ClickRequest.prototype.toJSON = function() {
            return ClickRequest.toObject(this, $protobuf.util.toJSONOptions);
        };

        /**
         * Gets the type url for ClickRequest
         * @function getTypeUrl
         * @memberof realtime.ClickRequest
         * @static
         * @param {string} [prefix] Custom type url prefix, defaults to `"type.googleapis.com"`
         * @returns {string} The type url
         */
        ClickRequest.getTypeUrl = function(prefix) {
            if (prefix === $undefined)
                prefix = "type.googleapis.com";
            return prefix + "/realtime.ClickRequest";
        };

        return ClickRequest;
    })();

    realtime.ClickAck = (function() {

        /**
         * Properties of a ClickAck.
         * @typedef {Object} realtime.ClickAck.$Properties
         * @property {number|Long|null} [delta] ClickAck delta
         * @property {boolean|null} [critical] ClickAck critical
         * @property {number|Long|null} [bossDamage] ClickAck bossDamage
         * @property {number|Long|null} [myBossDamage] ClickAck myBossDamage
         * @property {number|null} [bossLeaderboardCount] ClickAck bossLeaderboardCount
         * @property {string|null} [damageType] ClickAck damageType
         * @property {Array.<realtime.TalentTriggerEvent.$Properties>|null} [talentEvents] ClickAck talentEvents
         * @property {Array.<realtime.BossPartStateDelta.$Properties>|null} [partStateDeltas] ClickAck partStateDeltas
         * @property {realtime.TalentCombatState.$Properties|null} [talentCombatState] ClickAck talentCombatState
         * @property {realtime.UserDeltaPatch.$Properties|null} [userDelta] ClickAck userDelta
         * @property {realtime.ButtonRef.$Properties|null} [button] ClickAck button
         * @property {string|null} [commandId] ClickAck commandId
         * @property {number|Long|null} [clickCount] ClickAck clickCount
         * @property {Array.<Uint8Array>} [$unknowns] Unknown fields preserved while decoding when enabled
         */

        /**
         * Properties of a ClickAck.
         * @memberof realtime
         * @interface IClickAck
         * @augments realtime.ClickAck.$Properties
         * @deprecated Use realtime.ClickAck.$Properties instead.
         */

        /**
         * Shape of a ClickAck.
         * @typedef {realtime.ClickAck.$Properties} realtime.ClickAck.$Shape
         */

        /**
         * Constructs a new ClickAck.
         * @memberof realtime
         * @classdesc Represents a ClickAck.
         * @constructor
         * @param {realtime.ClickAck.$Properties=} [properties] Properties to set
         * @property {Array.<Uint8Array>} [$unknowns] Unknown fields preserved while decoding when enabled
         */
        const ClickAck = function (properties) {
            this.talentEvents = [];
            this.partStateDeltas = [];
            if (properties)
                for (let keys = $Object.keys(properties), i = 0; i < keys.length; ++i)
                    if (properties[keys[i]] != null && keys[i] !== "__proto__")
                        this[keys[i]] = properties[keys[i]];
        };

        /**
         * ClickAck delta.
         * @member {number|Long} delta
         * @memberof realtime.ClickAck
         * @instance
         */
        ClickAck.prototype.delta = $util.Long ? $util.Long.fromBits(0,0,false) : 0;

        /**
         * ClickAck critical.
         * @member {boolean} critical
         * @memberof realtime.ClickAck
         * @instance
         */
        ClickAck.prototype.critical = false;

        /**
         * ClickAck bossDamage.
         * @member {number|Long} bossDamage
         * @memberof realtime.ClickAck
         * @instance
         */
        ClickAck.prototype.bossDamage = $util.Long ? $util.Long.fromBits(0,0,false) : 0;

        /**
         * ClickAck myBossDamage.
         * @member {number|Long} myBossDamage
         * @memberof realtime.ClickAck
         * @instance
         */
        ClickAck.prototype.myBossDamage = $util.Long ? $util.Long.fromBits(0,0,false) : 0;

        /**
         * ClickAck bossLeaderboardCount.
         * @member {number} bossLeaderboardCount
         * @memberof realtime.ClickAck
         * @instance
         */
        ClickAck.prototype.bossLeaderboardCount = 0;

        /**
         * ClickAck damageType.
         * @member {string} damageType
         * @memberof realtime.ClickAck
         * @instance
         */
        ClickAck.prototype.damageType = "";

        /**
         * ClickAck talentEvents.
         * @member {Array.<realtime.TalentTriggerEvent.$Properties>} talentEvents
         * @memberof realtime.ClickAck
         * @instance
         */
        ClickAck.prototype.talentEvents = $util.emptyArray;

        /**
         * ClickAck partStateDeltas.
         * @member {Array.<realtime.BossPartStateDelta.$Properties>} partStateDeltas
         * @memberof realtime.ClickAck
         * @instance
         */
        ClickAck.prototype.partStateDeltas = $util.emptyArray;

        /**
         * ClickAck talentCombatState.
         * @member {realtime.TalentCombatState.$Properties|null|undefined} talentCombatState
         * @memberof realtime.ClickAck
         * @instance
         */
        ClickAck.prototype.talentCombatState = null;

        /**
         * ClickAck userDelta.
         * @member {realtime.UserDeltaPatch.$Properties|null|undefined} userDelta
         * @memberof realtime.ClickAck
         * @instance
         */
        ClickAck.prototype.userDelta = null;

        /**
         * ClickAck button.
         * @member {realtime.ButtonRef.$Properties|null|undefined} button
         * @memberof realtime.ClickAck
         * @instance
         */
        ClickAck.prototype.button = null;

        /**
         * ClickAck commandId.
         * @member {string} commandId
         * @memberof realtime.ClickAck
         * @instance
         */
        ClickAck.prototype.commandId = "";

        /**
         * ClickAck clickCount.
         * @member {number|Long} clickCount
         * @memberof realtime.ClickAck
         * @instance
         */
        ClickAck.prototype.clickCount = $util.Long ? $util.Long.fromBits(0,0,false) : 0;

        /**
         * Creates a new ClickAck instance using the specified properties.
         * @function create
         * @memberof realtime.ClickAck
         * @static
         * @param {realtime.ClickAck.$Properties=} [properties] Properties to set
         * @returns {realtime.ClickAck} ClickAck instance
         * @type {{
         *   (properties: realtime.ClickAck.$Shape): realtime.ClickAck & realtime.ClickAck.$Shape;
         *   (properties?: realtime.ClickAck.$Properties): realtime.ClickAck;
         * }}
         */
        ClickAck.create = function(properties) {
            return new ClickAck(properties);
        };

        /**
         * Encodes the specified ClickAck message. Does not implicitly {@link realtime.ClickAck.verify|verify} messages.
         * @function encode
         * @memberof realtime.ClickAck
         * @static
         * @param {realtime.ClickAck.$Properties} message ClickAck message or plain object to encode
         * @param {$protobuf.Writer} [writer] Writer to encode to
         * @returns {$protobuf.Writer} Writer
         */
        ClickAck.encode = function (message, writer, _depth) {
            if (!writer)
                writer = $Writer.create();
            if (_depth === $undefined)
                _depth = 0;
            if (_depth > $util.recursionLimit)
                throw $Error("max depth exceeded");
            if (message.delta != null && $Object.hasOwnProperty.call(message, "delta") && (typeof message.delta === "object" ? message.delta.low || message.delta.high : message.delta !== 0))
                writer.uint32(/* id 1, wireType 0 =*/8).int64(message.delta);
            if (message.critical != null && $Object.hasOwnProperty.call(message, "critical") && message.critical !== false)
                writer.uint32(/* id 2, wireType 0 =*/16).bool(message.critical);
            if (message.bossDamage != null && $Object.hasOwnProperty.call(message, "bossDamage") && (typeof message.bossDamage === "object" ? message.bossDamage.low || message.bossDamage.high : message.bossDamage !== 0))
                writer.uint32(/* id 3, wireType 0 =*/24).int64(message.bossDamage);
            if (message.myBossDamage != null && $Object.hasOwnProperty.call(message, "myBossDamage") && (typeof message.myBossDamage === "object" ? message.myBossDamage.low || message.myBossDamage.high : message.myBossDamage !== 0))
                writer.uint32(/* id 4, wireType 0 =*/32).int64(message.myBossDamage);
            if (message.bossLeaderboardCount != null && $Object.hasOwnProperty.call(message, "bossLeaderboardCount") && message.bossLeaderboardCount !== 0)
                writer.uint32(/* id 5, wireType 0 =*/40).int32(message.bossLeaderboardCount);
            if (message.damageType != null && $Object.hasOwnProperty.call(message, "damageType") && message.damageType !== "")
                writer.uint32(/* id 6, wireType 2 =*/50).string(message.damageType);
            if (message.talentEvents != null && message.talentEvents.length)
                for (let i = 0; i < message.talentEvents.length; ++i)
                    $root.realtime.TalentTriggerEvent.encode(message.talentEvents[i], writer.uint32(/* id 7, wireType 2 =*/58).fork(), _depth + 1).ldelim();
            if (message.partStateDeltas != null && message.partStateDeltas.length)
                for (let i = 0; i < message.partStateDeltas.length; ++i)
                    $root.realtime.BossPartStateDelta.encode(message.partStateDeltas[i], writer.uint32(/* id 8, wireType 2 =*/66).fork(), _depth + 1).ldelim();
            if (message.talentCombatState != null && $Object.hasOwnProperty.call(message, "talentCombatState"))
                $root.realtime.TalentCombatState.encode(message.talentCombatState, writer.uint32(/* id 9, wireType 2 =*/74).fork(), _depth + 1).ldelim();
            if (message.userDelta != null && $Object.hasOwnProperty.call(message, "userDelta"))
                $root.realtime.UserDeltaPatch.encode(message.userDelta, writer.uint32(/* id 10, wireType 2 =*/82).fork(), _depth + 1).ldelim();
            if (message.button != null && $Object.hasOwnProperty.call(message, "button"))
                $root.realtime.ButtonRef.encode(message.button, writer.uint32(/* id 11, wireType 2 =*/90).fork(), _depth + 1).ldelim();
            if (message.commandId != null && $Object.hasOwnProperty.call(message, "commandId") && message.commandId !== "")
                writer.uint32(/* id 12, wireType 2 =*/98).string(message.commandId);
            if (message.clickCount != null && $Object.hasOwnProperty.call(message, "clickCount") && (typeof message.clickCount === "object" ? message.clickCount.low || message.clickCount.high : message.clickCount !== 0))
                writer.uint32(/* id 13, wireType 0 =*/104).int64(message.clickCount);
            if (message.$unknowns != null && $Object.hasOwnProperty.call(message, "$unknowns"))
                for (let i = 0; i < message.$unknowns.length; ++i)
                    writer.raw(message.$unknowns[i]);
            return writer;
        };

        /**
         * Encodes the specified ClickAck message, length delimited. Does not implicitly {@link realtime.ClickAck.verify|verify} messages.
         * @function encodeDelimited
         * @memberof realtime.ClickAck
         * @static
         * @param {realtime.ClickAck.$Properties} message ClickAck message or plain object to encode
         * @param {$protobuf.Writer} [writer] Writer to encode to
         * @returns {$protobuf.Writer} Writer
         */
        ClickAck.encodeDelimited = function(message, writer) {
            return this.encode(message, (writer || $Writer.create()).fork()).ldelim();
        };

        /**
         * Decodes a ClickAck message from the specified reader or buffer.
         * @function decode
         * @memberof realtime.ClickAck
         * @static
         * @param {$protobuf.Reader|Uint8Array} reader Reader or buffer to decode from
         * @param {number} [length] Message length if known beforehand
         * @returns {realtime.ClickAck & realtime.ClickAck.$Shape} ClickAck
         * @throws {Error} If the payload is not a reader or valid buffer
         * @throws {$protobuf.util.ProtocolError} If required fields are missing
         */
        ClickAck.decode = function (reader, length, _end, _depth, _target) {
            if (!(reader instanceof $Reader))
                reader = $Reader.create(reader);
            if (_depth === $undefined)
                _depth = 0;
            if (_depth > $Reader.recursionLimit)
                throw $Error("max depth exceeded");
            let end, message, value;
            if (length === $undefined)
                end = reader.len;
            else {
                end = reader.pos + length;
                if (end > reader.len)
                    throw $RangeError("index out of range");
                length = reader.len;
                reader.len = end;
            }
            message = _target || new $root.realtime.ClickAck();
            while (reader.pos < end) {
                let start = reader.pos;
                let tag = reader.tag();
                if (tag === _end) {
                    _end = $undefined;
                    break;
                }
                let wireType = tag & 7;
                switch (tag >>>= 3) {
                case 1: {
                        if (wireType !== 0)
                            break;
                        if (typeof (value = reader.int64()) === "object" ? value.low || value.high : value !== 0)
                            message.delta = value;
                        else
                            delete message.delta;
                        continue;
                    }
                case 2: {
                        if (wireType !== 0)
                            break;
                        if (value = reader.bool())
                            message.critical = value;
                        else
                            delete message.critical;
                        continue;
                    }
                case 3: {
                        if (wireType !== 0)
                            break;
                        if (typeof (value = reader.int64()) === "object" ? value.low || value.high : value !== 0)
                            message.bossDamage = value;
                        else
                            delete message.bossDamage;
                        continue;
                    }
                case 4: {
                        if (wireType !== 0)
                            break;
                        if (typeof (value = reader.int64()) === "object" ? value.low || value.high : value !== 0)
                            message.myBossDamage = value;
                        else
                            delete message.myBossDamage;
                        continue;
                    }
                case 5: {
                        if (wireType !== 0)
                            break;
                        if (value = reader.int32())
                            message.bossLeaderboardCount = value;
                        else
                            delete message.bossLeaderboardCount;
                        continue;
                    }
                case 6: {
                        if (wireType !== 2)
                            break;
                        if ((value = reader.stringVerify()).length)
                            message.damageType = value;
                        else
                            delete message.damageType;
                        continue;
                    }
                case 7: {
                        if (wireType !== 2)
                            break;
                        if (!(message.talentEvents && message.talentEvents.length))
                            message.talentEvents = [];
                        message.talentEvents.push($root.realtime.TalentTriggerEvent.decode(reader, reader.size(), $undefined, _depth + 1));
                        continue;
                    }
                case 8: {
                        if (wireType !== 2)
                            break;
                        if (!(message.partStateDeltas && message.partStateDeltas.length))
                            message.partStateDeltas = [];
                        message.partStateDeltas.push($root.realtime.BossPartStateDelta.decode(reader, reader.size(), $undefined, _depth + 1));
                        continue;
                    }
                case 9: {
                        if (wireType !== 2)
                            break;
                        message.talentCombatState = $root.realtime.TalentCombatState.decode(reader, reader.size(), $undefined, _depth + 1, message.talentCombatState);
                        continue;
                    }
                case 10: {
                        if (wireType !== 2)
                            break;
                        message.userDelta = $root.realtime.UserDeltaPatch.decode(reader, reader.size(), $undefined, _depth + 1, message.userDelta);
                        continue;
                    }
                case 11: {
                        if (wireType !== 2)
                            break;
                        message.button = $root.realtime.ButtonRef.decode(reader, reader.size(), $undefined, _depth + 1, message.button);
                        continue;
                    }
                case 12: {
                        if (wireType !== 2)
                            break;
                        if ((value = reader.stringVerify()).length)
                            message.commandId = value;
                        else
                            delete message.commandId;
                        continue;
                    }
                case 13: {
                        if (wireType !== 0)
                            break;
                        if (typeof (value = reader.int64()) === "object" ? value.low || value.high : value !== 0)
                            message.clickCount = value;
                        else
                            delete message.clickCount;
                        continue;
                    }
                }
                reader.skipType(wireType, _depth, tag);
                if (!reader.discardUnknown) {
                    $util.makeProp(message, "$unknowns", false);
                    (message.$unknowns || (message.$unknowns = [])).push(reader.raw(start, reader.pos));
                }
            }
            if (length !== $undefined) {
                if (reader.pos !== end)
                    throw $RangeError("index out of range");
                reader.len = length;
            }
            if (_end !== $undefined)
                throw $Error("missing end group");
            return message;
        };

        /**
         * Decodes a ClickAck message from the specified reader or buffer, length delimited.
         * @function decodeDelimited
         * @memberof realtime.ClickAck
         * @static
         * @param {$protobuf.Reader|Uint8Array} reader Reader or buffer to decode from
         * @returns {realtime.ClickAck & realtime.ClickAck.$Shape} ClickAck
         * @throws {Error} If the payload is not a reader or valid buffer
         * @throws {$protobuf.util.ProtocolError} If required fields are missing
         */
        ClickAck.decodeDelimited = function(reader) {
            if (!(reader instanceof $Reader))
                reader = new $Reader(reader);
            return this.decode(reader, reader.size());
        };

        /**
         * Verifies a ClickAck message.
         * @function verify
         * @memberof realtime.ClickAck
         * @static
         * @param {Object.<string,*>} message Plain object to verify
         * @returns {string|null} `null` if valid, otherwise the reason why it is not
         */
        ClickAck.verify = function (message, _depth) {
            if (typeof message !== "object" || message === null)
                return "object expected";
            if (_depth === $undefined)
                _depth = 0;
            if (_depth > $util.recursionLimit)
                return "max depth exceeded";
            if (message.delta != null && $Object.hasOwnProperty.call(message, "delta"))
                if (!$util.isInteger(message.delta) && !(message.delta && $util.isInteger(message.delta.low) && $util.isInteger(message.delta.high)))
                    return "delta: integer|Long expected";
            if (message.critical != null && $Object.hasOwnProperty.call(message, "critical"))
                if (typeof message.critical !== "boolean")
                    return "critical: boolean expected";
            if (message.bossDamage != null && $Object.hasOwnProperty.call(message, "bossDamage"))
                if (!$util.isInteger(message.bossDamage) && !(message.bossDamage && $util.isInteger(message.bossDamage.low) && $util.isInteger(message.bossDamage.high)))
                    return "bossDamage: integer|Long expected";
            if (message.myBossDamage != null && $Object.hasOwnProperty.call(message, "myBossDamage"))
                if (!$util.isInteger(message.myBossDamage) && !(message.myBossDamage && $util.isInteger(message.myBossDamage.low) && $util.isInteger(message.myBossDamage.high)))
                    return "myBossDamage: integer|Long expected";
            if (message.bossLeaderboardCount != null && $Object.hasOwnProperty.call(message, "bossLeaderboardCount"))
                if (!$util.isInteger(message.bossLeaderboardCount))
                    return "bossLeaderboardCount: integer expected";
            if (message.damageType != null && $Object.hasOwnProperty.call(message, "damageType"))
                if (!$util.isString(message.damageType))
                    return "damageType: string expected";
            if (message.talentEvents != null && $Object.hasOwnProperty.call(message, "talentEvents")) {
                if (!$Array.isArray(message.talentEvents))
                    return "talentEvents: array expected";
                for (let i = 0; i < message.talentEvents.length; ++i) {
                    let error = $root.realtime.TalentTriggerEvent.verify(message.talentEvents[i], _depth + 1);
                    if (error)
                        return "talentEvents." + error;
                }
            }
            if (message.partStateDeltas != null && $Object.hasOwnProperty.call(message, "partStateDeltas")) {
                if (!$Array.isArray(message.partStateDeltas))
                    return "partStateDeltas: array expected";
                for (let i = 0; i < message.partStateDeltas.length; ++i) {
                    let error = $root.realtime.BossPartStateDelta.verify(message.partStateDeltas[i], _depth + 1);
                    if (error)
                        return "partStateDeltas." + error;
                }
            }
            if (message.talentCombatState != null && $Object.hasOwnProperty.call(message, "talentCombatState")) {
                let error = $root.realtime.TalentCombatState.verify(message.talentCombatState, _depth + 1);
                if (error)
                    return "talentCombatState." + error;
            }
            if (message.userDelta != null && $Object.hasOwnProperty.call(message, "userDelta")) {
                let error = $root.realtime.UserDeltaPatch.verify(message.userDelta, _depth + 1);
                if (error)
                    return "userDelta." + error;
            }
            if (message.button != null && $Object.hasOwnProperty.call(message, "button")) {
                let error = $root.realtime.ButtonRef.verify(message.button, _depth + 1);
                if (error)
                    return "button." + error;
            }
            if (message.commandId != null && $Object.hasOwnProperty.call(message, "commandId"))
                if (!$util.isString(message.commandId))
                    return "commandId: string expected";
            if (message.clickCount != null && $Object.hasOwnProperty.call(message, "clickCount"))
                if (!$util.isInteger(message.clickCount) && !(message.clickCount && $util.isInteger(message.clickCount.low) && $util.isInteger(message.clickCount.high)))
                    return "clickCount: integer|Long expected";
            return null;
        };

        /**
         * Creates a ClickAck message from a plain object. Also converts values to their respective internal types.
         * @function fromObject
         * @memberof realtime.ClickAck
         * @static
         * @param {Object.<string,*>} object Plain object
         * @returns {realtime.ClickAck} ClickAck
         */
        ClickAck.fromObject = function (object, _depth) {
            if (object instanceof $root.realtime.ClickAck)
                return object;
            if (!$util.isObject(object))
                throw $TypeError(".realtime.ClickAck: object expected");
            if (_depth === $undefined)
                _depth = 0;
            if (_depth > $util.recursionLimit)
                throw $Error("max depth exceeded");
            let message = new $root.realtime.ClickAck();
            if (object.delta != null)
                if (typeof object.delta === "object" ? object.delta.low || object.delta.high : $Number(object.delta) !== 0)
                    if ($util.Long)
                        message.delta = $util.Long.fromValue(object.delta, false);
                    else if (typeof object.delta === "string")
                        message.delta = $parseInt(object.delta, 10);
                    else if (typeof object.delta === "number")
                        message.delta = object.delta;
                    else if (typeof object.delta === "object")
                        message.delta = new $util.LongBits(object.delta.low >>> 0, object.delta.high >>> 0).toNumber();
            if (object.critical != null)
                if (object.critical)
                    message.critical = $Boolean(object.critical);
            if (object.bossDamage != null)
                if (typeof object.bossDamage === "object" ? object.bossDamage.low || object.bossDamage.high : $Number(object.bossDamage) !== 0)
                    if ($util.Long)
                        message.bossDamage = $util.Long.fromValue(object.bossDamage, false);
                    else if (typeof object.bossDamage === "string")
                        message.bossDamage = $parseInt(object.bossDamage, 10);
                    else if (typeof object.bossDamage === "number")
                        message.bossDamage = object.bossDamage;
                    else if (typeof object.bossDamage === "object")
                        message.bossDamage = new $util.LongBits(object.bossDamage.low >>> 0, object.bossDamage.high >>> 0).toNumber();
            if (object.myBossDamage != null)
                if (typeof object.myBossDamage === "object" ? object.myBossDamage.low || object.myBossDamage.high : $Number(object.myBossDamage) !== 0)
                    if ($util.Long)
                        message.myBossDamage = $util.Long.fromValue(object.myBossDamage, false);
                    else if (typeof object.myBossDamage === "string")
                        message.myBossDamage = $parseInt(object.myBossDamage, 10);
                    else if (typeof object.myBossDamage === "number")
                        message.myBossDamage = object.myBossDamage;
                    else if (typeof object.myBossDamage === "object")
                        message.myBossDamage = new $util.LongBits(object.myBossDamage.low >>> 0, object.myBossDamage.high >>> 0).toNumber();
            if (object.bossLeaderboardCount != null)
                if ($Number(object.bossLeaderboardCount) !== 0)
                    message.bossLeaderboardCount = object.bossLeaderboardCount | 0;
            if (object.damageType != null)
                if (typeof object.damageType !== "string" || object.damageType.length)
                    message.damageType = $String(object.damageType);
            if (object.talentEvents) {
                if (!$Array.isArray(object.talentEvents))
                    throw $TypeError(".realtime.ClickAck.talentEvents: array expected");
                message.talentEvents = $Array(object.talentEvents.length);
                for (let i = 0; i < object.talentEvents.length; ++i) {
                    if (!$util.isObject(object.talentEvents[i]))
                        throw $TypeError(".realtime.ClickAck.talentEvents: object expected");
                    message.talentEvents[i] = $root.realtime.TalentTriggerEvent.fromObject(object.talentEvents[i], _depth + 1);
                }
            }
            if (object.partStateDeltas) {
                if (!$Array.isArray(object.partStateDeltas))
                    throw $TypeError(".realtime.ClickAck.partStateDeltas: array expected");
                message.partStateDeltas = $Array(object.partStateDeltas.length);
                for (let i = 0; i < object.partStateDeltas.length; ++i) {
                    if (!$util.isObject(object.partStateDeltas[i]))
                        throw $TypeError(".realtime.ClickAck.partStateDeltas: object expected");
                    message.partStateDeltas[i] = $root.realtime.BossPartStateDelta.fromObject(object.partStateDeltas[i], _depth + 1);
                }
            }
            if (object.talentCombatState != null) {
                if (!$util.isObject(object.talentCombatState))
                    throw $TypeError(".realtime.ClickAck.talentCombatState: object expected");
                message.talentCombatState = $root.realtime.TalentCombatState.fromObject(object.talentCombatState, _depth + 1);
            }
            if (object.userDelta != null) {
                if (!$util.isObject(object.userDelta))
                    throw $TypeError(".realtime.ClickAck.userDelta: object expected");
                message.userDelta = $root.realtime.UserDeltaPatch.fromObject(object.userDelta, _depth + 1);
            }
            if (object.button != null) {
                if (!$util.isObject(object.button))
                    throw $TypeError(".realtime.ClickAck.button: object expected");
                message.button = $root.realtime.ButtonRef.fromObject(object.button, _depth + 1);
            }
            if (object.commandId != null)
                if (typeof object.commandId !== "string" || object.commandId.length)
                    message.commandId = $String(object.commandId);
            if (object.clickCount != null)
                if (typeof object.clickCount === "object" ? object.clickCount.low || object.clickCount.high : $Number(object.clickCount) !== 0)
                    if ($util.Long)
                        message.clickCount = $util.Long.fromValue(object.clickCount, false);
                    else if (typeof object.clickCount === "string")
                        message.clickCount = $parseInt(object.clickCount, 10);
                    else if (typeof object.clickCount === "number")
                        message.clickCount = object.clickCount;
                    else if (typeof object.clickCount === "object")
                        message.clickCount = new $util.LongBits(object.clickCount.low >>> 0, object.clickCount.high >>> 0).toNumber();
            return message;
        };

        /**
         * Creates a plain object from a ClickAck message. Also converts values to other types if specified.
         * @function toObject
         * @memberof realtime.ClickAck
         * @static
         * @param {realtime.ClickAck} message ClickAck
         * @param {$protobuf.IConversionOptions} [options] Conversion options
         * @returns {Object.<string,*>} Plain object
         */
        ClickAck.toObject = function (message, options, _depth) {
            if (!options)
                options = {};
            if (_depth === $undefined)
                _depth = 0;
            if (_depth > $util.recursionLimit)
                throw $Error("max depth exceeded");
            let object = {};
            if (options.arrays || options.defaults) {
                object.talentEvents = [];
                object.partStateDeltas = [];
            }
            if (options.defaults) {
                if ($util.Long) {
                    let long = new $util.Long(0, 0, false);
                    object.delta = options.longs === $String ? long.toString() : options.longs === $Number ? long.toNumber() : typeof $BigInt !== "undefined" && options.longs === $BigInt ? long.toBigInt() : long;
                } else
                    object.delta = options.longs === $String ? "0" : typeof $BigInt !== "undefined" && options.longs === $BigInt ? $BigInt("0") : 0;
                object.critical = false;
                if ($util.Long) {
                    let long = new $util.Long(0, 0, false);
                    object.bossDamage = options.longs === $String ? long.toString() : options.longs === $Number ? long.toNumber() : typeof $BigInt !== "undefined" && options.longs === $BigInt ? long.toBigInt() : long;
                } else
                    object.bossDamage = options.longs === $String ? "0" : typeof $BigInt !== "undefined" && options.longs === $BigInt ? $BigInt("0") : 0;
                if ($util.Long) {
                    let long = new $util.Long(0, 0, false);
                    object.myBossDamage = options.longs === $String ? long.toString() : options.longs === $Number ? long.toNumber() : typeof $BigInt !== "undefined" && options.longs === $BigInt ? long.toBigInt() : long;
                } else
                    object.myBossDamage = options.longs === $String ? "0" : typeof $BigInt !== "undefined" && options.longs === $BigInt ? $BigInt("0") : 0;
                object.bossLeaderboardCount = 0;
                object.damageType = "";
                object.talentCombatState = null;
                object.userDelta = null;
                object.button = null;
                object.commandId = "";
                if ($util.Long) {
                    let long = new $util.Long(0, 0, false);
                    object.clickCount = options.longs === $String ? long.toString() : options.longs === $Number ? long.toNumber() : typeof $BigInt !== "undefined" && options.longs === $BigInt ? long.toBigInt() : long;
                } else
                    object.clickCount = options.longs === $String ? "0" : typeof $BigInt !== "undefined" && options.longs === $BigInt ? $BigInt("0") : 0;
            }
            if (message.delta != null && $Object.hasOwnProperty.call(message, "delta"))
                if (typeof $BigInt !== "undefined" && options.longs === $BigInt)
                    object.delta = typeof message.delta === "number" ? $BigInt(message.delta) : $util.Long.fromBits(message.delta.low >>> 0, message.delta.high >>> 0, false).toBigInt();
                else if (typeof message.delta === "number")
                    object.delta = options.longs === $String ? $String(message.delta) : message.delta;
                else
                    object.delta = options.longs === $String ? $util.Long.prototype.toString.call(message.delta) : options.longs === $Number ? new $util.LongBits(message.delta.low >>> 0, message.delta.high >>> 0).toNumber() : message.delta;
            if (message.critical != null && $Object.hasOwnProperty.call(message, "critical"))
                object.critical = message.critical;
            if (message.bossDamage != null && $Object.hasOwnProperty.call(message, "bossDamage"))
                if (typeof $BigInt !== "undefined" && options.longs === $BigInt)
                    object.bossDamage = typeof message.bossDamage === "number" ? $BigInt(message.bossDamage) : $util.Long.fromBits(message.bossDamage.low >>> 0, message.bossDamage.high >>> 0, false).toBigInt();
                else if (typeof message.bossDamage === "number")
                    object.bossDamage = options.longs === $String ? $String(message.bossDamage) : message.bossDamage;
                else
                    object.bossDamage = options.longs === $String ? $util.Long.prototype.toString.call(message.bossDamage) : options.longs === $Number ? new $util.LongBits(message.bossDamage.low >>> 0, message.bossDamage.high >>> 0).toNumber() : message.bossDamage;
            if (message.myBossDamage != null && $Object.hasOwnProperty.call(message, "myBossDamage"))
                if (typeof $BigInt !== "undefined" && options.longs === $BigInt)
                    object.myBossDamage = typeof message.myBossDamage === "number" ? $BigInt(message.myBossDamage) : $util.Long.fromBits(message.myBossDamage.low >>> 0, message.myBossDamage.high >>> 0, false).toBigInt();
                else if (typeof message.myBossDamage === "number")
                    object.myBossDamage = options.longs === $String ? $String(message.myBossDamage) : message.myBossDamage;
                else
                    object.myBossDamage = options.longs === $String ? $util.Long.prototype.toString.call(message.myBossDamage) : options.longs === $Number ? new $util.LongBits(message.myBossDamage.low >>> 0, message.myBossDamage.high >>> 0).toNumber() : message.myBossDamage;
            if (message.bossLeaderboardCount != null && $Object.hasOwnProperty.call(message, "bossLeaderboardCount"))
                object.bossLeaderboardCount = message.bossLeaderboardCount;
            if (message.damageType != null && $Object.hasOwnProperty.call(message, "damageType"))
                object.damageType = message.damageType;
            if (message.talentEvents && message.talentEvents.length) {
                object.talentEvents = $Array(message.talentEvents.length);
                for (let j = 0; j < message.talentEvents.length; ++j)
                    object.talentEvents[j] = $root.realtime.TalentTriggerEvent.toObject(message.talentEvents[j], options, _depth + 1);
            }
            if (message.partStateDeltas && message.partStateDeltas.length) {
                object.partStateDeltas = $Array(message.partStateDeltas.length);
                for (let j = 0; j < message.partStateDeltas.length; ++j)
                    object.partStateDeltas[j] = $root.realtime.BossPartStateDelta.toObject(message.partStateDeltas[j], options, _depth + 1);
            }
            if (message.talentCombatState != null && $Object.hasOwnProperty.call(message, "talentCombatState"))
                object.talentCombatState = $root.realtime.TalentCombatState.toObject(message.talentCombatState, options, _depth + 1);
            if (message.userDelta != null && $Object.hasOwnProperty.call(message, "userDelta"))
                object.userDelta = $root.realtime.UserDeltaPatch.toObject(message.userDelta, options, _depth + 1);
            if (message.button != null && $Object.hasOwnProperty.call(message, "button"))
                object.button = $root.realtime.ButtonRef.toObject(message.button, options, _depth + 1);
            if (message.commandId != null && $Object.hasOwnProperty.call(message, "commandId"))
                object.commandId = message.commandId;
            if (message.clickCount != null && $Object.hasOwnProperty.call(message, "clickCount"))
                if (typeof $BigInt !== "undefined" && options.longs === $BigInt)
                    object.clickCount = typeof message.clickCount === "number" ? $BigInt(message.clickCount) : $util.Long.fromBits(message.clickCount.low >>> 0, message.clickCount.high >>> 0, false).toBigInt();
                else if (typeof message.clickCount === "number")
                    object.clickCount = options.longs === $String ? $String(message.clickCount) : message.clickCount;
                else
                    object.clickCount = options.longs === $String ? $util.Long.prototype.toString.call(message.clickCount) : options.longs === $Number ? new $util.LongBits(message.clickCount.low >>> 0, message.clickCount.high >>> 0).toNumber() : message.clickCount;
            return object;
        };

        /**
         * Converts this ClickAck to JSON.
         * @function toJSON
         * @memberof realtime.ClickAck
         * @instance
         * @returns {Object.<string,*>} JSON object
         */
        ClickAck.prototype.toJSON = function() {
            return ClickAck.toObject(this, $protobuf.util.toJSONOptions);
        };

        /**
         * Gets the type url for ClickAck
         * @function getTypeUrl
         * @memberof realtime.ClickAck
         * @static
         * @param {string} [prefix] Custom type url prefix, defaults to `"type.googleapis.com"`
         * @returns {string} The type url
         */
        ClickAck.getTypeUrl = function(prefix) {
            if (prefix === $undefined)
                prefix = "type.googleapis.com";
            return prefix + "/realtime.ClickAck";
        };

        return ClickAck;
    })();

    realtime.UserDeltaPatch = (function() {

        /**
         * Properties of a UserDeltaPatch.
         * @typedef {Object} realtime.UserDeltaPatch.$Properties
         * @property {number|Long|null} [gold] UserDeltaPatch gold
         * @property {number|Long|null} [stones] UserDeltaPatch stones
         * @property {number|Long|null} [talentPoints] UserDeltaPatch talentPoints
         * @property {Array.<Uint8Array>} [$unknowns] Unknown fields preserved while decoding when enabled
         */

        /**
         * Properties of a UserDeltaPatch.
         * @memberof realtime
         * @interface IUserDeltaPatch
         * @augments realtime.UserDeltaPatch.$Properties
         * @deprecated Use realtime.UserDeltaPatch.$Properties instead.
         */

        /**
         * Shape of a UserDeltaPatch.
         * @typedef {realtime.UserDeltaPatch.$Properties} realtime.UserDeltaPatch.$Shape
         */

        /**
         * Constructs a new UserDeltaPatch.
         * @memberof realtime
         * @classdesc Represents a UserDeltaPatch.
         * @constructor
         * @param {realtime.UserDeltaPatch.$Properties=} [properties] Properties to set
         * @property {Array.<Uint8Array>} [$unknowns] Unknown fields preserved while decoding when enabled
         */
        const UserDeltaPatch = function (properties) {
            if (properties)
                for (let keys = $Object.keys(properties), i = 0; i < keys.length; ++i)
                    if (properties[keys[i]] != null && keys[i] !== "__proto__")
                        this[keys[i]] = properties[keys[i]];
        };

        /**
         * UserDeltaPatch gold.
         * @member {number|Long} gold
         * @memberof realtime.UserDeltaPatch
         * @instance
         */
        UserDeltaPatch.prototype.gold = $util.Long ? $util.Long.fromBits(0,0,false) : 0;

        /**
         * UserDeltaPatch stones.
         * @member {number|Long} stones
         * @memberof realtime.UserDeltaPatch
         * @instance
         */
        UserDeltaPatch.prototype.stones = $util.Long ? $util.Long.fromBits(0,0,false) : 0;

        /**
         * UserDeltaPatch talentPoints.
         * @member {number|Long} talentPoints
         * @memberof realtime.UserDeltaPatch
         * @instance
         */
        UserDeltaPatch.prototype.talentPoints = $util.Long ? $util.Long.fromBits(0,0,false) : 0;

        /**
         * Creates a new UserDeltaPatch instance using the specified properties.
         * @function create
         * @memberof realtime.UserDeltaPatch
         * @static
         * @param {realtime.UserDeltaPatch.$Properties=} [properties] Properties to set
         * @returns {realtime.UserDeltaPatch} UserDeltaPatch instance
         * @type {{
         *   (properties: realtime.UserDeltaPatch.$Shape): realtime.UserDeltaPatch & realtime.UserDeltaPatch.$Shape;
         *   (properties?: realtime.UserDeltaPatch.$Properties): realtime.UserDeltaPatch;
         * }}
         */
        UserDeltaPatch.create = function(properties) {
            return new UserDeltaPatch(properties);
        };

        /**
         * Encodes the specified UserDeltaPatch message. Does not implicitly {@link realtime.UserDeltaPatch.verify|verify} messages.
         * @function encode
         * @memberof realtime.UserDeltaPatch
         * @static
         * @param {realtime.UserDeltaPatch.$Properties} message UserDeltaPatch message or plain object to encode
         * @param {$protobuf.Writer} [writer] Writer to encode to
         * @returns {$protobuf.Writer} Writer
         */
        UserDeltaPatch.encode = function (message, writer, _depth) {
            if (!writer)
                writer = $Writer.create();
            if (_depth === $undefined)
                _depth = 0;
            if (_depth > $util.recursionLimit)
                throw $Error("max depth exceeded");
            if (message.gold != null && $Object.hasOwnProperty.call(message, "gold") && (typeof message.gold === "object" ? message.gold.low || message.gold.high : message.gold !== 0))
                writer.uint32(/* id 1, wireType 0 =*/8).int64(message.gold);
            if (message.stones != null && $Object.hasOwnProperty.call(message, "stones") && (typeof message.stones === "object" ? message.stones.low || message.stones.high : message.stones !== 0))
                writer.uint32(/* id 2, wireType 0 =*/16).int64(message.stones);
            if (message.talentPoints != null && $Object.hasOwnProperty.call(message, "talentPoints") && (typeof message.talentPoints === "object" ? message.talentPoints.low || message.talentPoints.high : message.talentPoints !== 0))
                writer.uint32(/* id 3, wireType 0 =*/24).int64(message.talentPoints);
            if (message.$unknowns != null && $Object.hasOwnProperty.call(message, "$unknowns"))
                for (let i = 0; i < message.$unknowns.length; ++i)
                    writer.raw(message.$unknowns[i]);
            return writer;
        };

        /**
         * Encodes the specified UserDeltaPatch message, length delimited. Does not implicitly {@link realtime.UserDeltaPatch.verify|verify} messages.
         * @function encodeDelimited
         * @memberof realtime.UserDeltaPatch
         * @static
         * @param {realtime.UserDeltaPatch.$Properties} message UserDeltaPatch message or plain object to encode
         * @param {$protobuf.Writer} [writer] Writer to encode to
         * @returns {$protobuf.Writer} Writer
         */
        UserDeltaPatch.encodeDelimited = function(message, writer) {
            return this.encode(message, (writer || $Writer.create()).fork()).ldelim();
        };

        /**
         * Decodes a UserDeltaPatch message from the specified reader or buffer.
         * @function decode
         * @memberof realtime.UserDeltaPatch
         * @static
         * @param {$protobuf.Reader|Uint8Array} reader Reader or buffer to decode from
         * @param {number} [length] Message length if known beforehand
         * @returns {realtime.UserDeltaPatch & realtime.UserDeltaPatch.$Shape} UserDeltaPatch
         * @throws {Error} If the payload is not a reader or valid buffer
         * @throws {$protobuf.util.ProtocolError} If required fields are missing
         */
        UserDeltaPatch.decode = function (reader, length, _end, _depth, _target) {
            if (!(reader instanceof $Reader))
                reader = $Reader.create(reader);
            if (_depth === $undefined)
                _depth = 0;
            if (_depth > $Reader.recursionLimit)
                throw $Error("max depth exceeded");
            let end, message, value;
            if (length === $undefined)
                end = reader.len;
            else {
                end = reader.pos + length;
                if (end > reader.len)
                    throw $RangeError("index out of range");
                length = reader.len;
                reader.len = end;
            }
            message = _target || new $root.realtime.UserDeltaPatch();
            while (reader.pos < end) {
                let start = reader.pos;
                let tag = reader.tag();
                if (tag === _end) {
                    _end = $undefined;
                    break;
                }
                let wireType = tag & 7;
                switch (tag >>>= 3) {
                case 1: {
                        if (wireType !== 0)
                            break;
                        if (typeof (value = reader.int64()) === "object" ? value.low || value.high : value !== 0)
                            message.gold = value;
                        else
                            delete message.gold;
                        continue;
                    }
                case 2: {
                        if (wireType !== 0)
                            break;
                        if (typeof (value = reader.int64()) === "object" ? value.low || value.high : value !== 0)
                            message.stones = value;
                        else
                            delete message.stones;
                        continue;
                    }
                case 3: {
                        if (wireType !== 0)
                            break;
                        if (typeof (value = reader.int64()) === "object" ? value.low || value.high : value !== 0)
                            message.talentPoints = value;
                        else
                            delete message.talentPoints;
                        continue;
                    }
                }
                reader.skipType(wireType, _depth, tag);
                if (!reader.discardUnknown) {
                    $util.makeProp(message, "$unknowns", false);
                    (message.$unknowns || (message.$unknowns = [])).push(reader.raw(start, reader.pos));
                }
            }
            if (length !== $undefined) {
                if (reader.pos !== end)
                    throw $RangeError("index out of range");
                reader.len = length;
            }
            if (_end !== $undefined)
                throw $Error("missing end group");
            return message;
        };

        /**
         * Decodes a UserDeltaPatch message from the specified reader or buffer, length delimited.
         * @function decodeDelimited
         * @memberof realtime.UserDeltaPatch
         * @static
         * @param {$protobuf.Reader|Uint8Array} reader Reader or buffer to decode from
         * @returns {realtime.UserDeltaPatch & realtime.UserDeltaPatch.$Shape} UserDeltaPatch
         * @throws {Error} If the payload is not a reader or valid buffer
         * @throws {$protobuf.util.ProtocolError} If required fields are missing
         */
        UserDeltaPatch.decodeDelimited = function(reader) {
            if (!(reader instanceof $Reader))
                reader = new $Reader(reader);
            return this.decode(reader, reader.size());
        };

        /**
         * Verifies a UserDeltaPatch message.
         * @function verify
         * @memberof realtime.UserDeltaPatch
         * @static
         * @param {Object.<string,*>} message Plain object to verify
         * @returns {string|null} `null` if valid, otherwise the reason why it is not
         */
        UserDeltaPatch.verify = function (message, _depth) {
            if (typeof message !== "object" || message === null)
                return "object expected";
            if (_depth === $undefined)
                _depth = 0;
            if (_depth > $util.recursionLimit)
                return "max depth exceeded";
            if (message.gold != null && $Object.hasOwnProperty.call(message, "gold"))
                if (!$util.isInteger(message.gold) && !(message.gold && $util.isInteger(message.gold.low) && $util.isInteger(message.gold.high)))
                    return "gold: integer|Long expected";
            if (message.stones != null && $Object.hasOwnProperty.call(message, "stones"))
                if (!$util.isInteger(message.stones) && !(message.stones && $util.isInteger(message.stones.low) && $util.isInteger(message.stones.high)))
                    return "stones: integer|Long expected";
            if (message.talentPoints != null && $Object.hasOwnProperty.call(message, "talentPoints"))
                if (!$util.isInteger(message.talentPoints) && !(message.talentPoints && $util.isInteger(message.talentPoints.low) && $util.isInteger(message.talentPoints.high)))
                    return "talentPoints: integer|Long expected";
            return null;
        };

        /**
         * Creates a UserDeltaPatch message from a plain object. Also converts values to their respective internal types.
         * @function fromObject
         * @memberof realtime.UserDeltaPatch
         * @static
         * @param {Object.<string,*>} object Plain object
         * @returns {realtime.UserDeltaPatch} UserDeltaPatch
         */
        UserDeltaPatch.fromObject = function (object, _depth) {
            if (object instanceof $root.realtime.UserDeltaPatch)
                return object;
            if (!$util.isObject(object))
                throw $TypeError(".realtime.UserDeltaPatch: object expected");
            if (_depth === $undefined)
                _depth = 0;
            if (_depth > $util.recursionLimit)
                throw $Error("max depth exceeded");
            let message = new $root.realtime.UserDeltaPatch();
            if (object.gold != null)
                if (typeof object.gold === "object" ? object.gold.low || object.gold.high : $Number(object.gold) !== 0)
                    if ($util.Long)
                        message.gold = $util.Long.fromValue(object.gold, false);
                    else if (typeof object.gold === "string")
                        message.gold = $parseInt(object.gold, 10);
                    else if (typeof object.gold === "number")
                        message.gold = object.gold;
                    else if (typeof object.gold === "object")
                        message.gold = new $util.LongBits(object.gold.low >>> 0, object.gold.high >>> 0).toNumber();
            if (object.stones != null)
                if (typeof object.stones === "object" ? object.stones.low || object.stones.high : $Number(object.stones) !== 0)
                    if ($util.Long)
                        message.stones = $util.Long.fromValue(object.stones, false);
                    else if (typeof object.stones === "string")
                        message.stones = $parseInt(object.stones, 10);
                    else if (typeof object.stones === "number")
                        message.stones = object.stones;
                    else if (typeof object.stones === "object")
                        message.stones = new $util.LongBits(object.stones.low >>> 0, object.stones.high >>> 0).toNumber();
            if (object.talentPoints != null)
                if (typeof object.talentPoints === "object" ? object.talentPoints.low || object.talentPoints.high : $Number(object.talentPoints) !== 0)
                    if ($util.Long)
                        message.talentPoints = $util.Long.fromValue(object.talentPoints, false);
                    else if (typeof object.talentPoints === "string")
                        message.talentPoints = $parseInt(object.talentPoints, 10);
                    else if (typeof object.talentPoints === "number")
                        message.talentPoints = object.talentPoints;
                    else if (typeof object.talentPoints === "object")
                        message.talentPoints = new $util.LongBits(object.talentPoints.low >>> 0, object.talentPoints.high >>> 0).toNumber();
            return message;
        };

        /**
         * Creates a plain object from a UserDeltaPatch message. Also converts values to other types if specified.
         * @function toObject
         * @memberof realtime.UserDeltaPatch
         * @static
         * @param {realtime.UserDeltaPatch} message UserDeltaPatch
         * @param {$protobuf.IConversionOptions} [options] Conversion options
         * @returns {Object.<string,*>} Plain object
         */
        UserDeltaPatch.toObject = function (message, options, _depth) {
            if (!options)
                options = {};
            if (_depth === $undefined)
                _depth = 0;
            if (_depth > $util.recursionLimit)
                throw $Error("max depth exceeded");
            let object = {};
            if (options.defaults) {
                if ($util.Long) {
                    let long = new $util.Long(0, 0, false);
                    object.gold = options.longs === $String ? long.toString() : options.longs === $Number ? long.toNumber() : typeof $BigInt !== "undefined" && options.longs === $BigInt ? long.toBigInt() : long;
                } else
                    object.gold = options.longs === $String ? "0" : typeof $BigInt !== "undefined" && options.longs === $BigInt ? $BigInt("0") : 0;
                if ($util.Long) {
                    let long = new $util.Long(0, 0, false);
                    object.stones = options.longs === $String ? long.toString() : options.longs === $Number ? long.toNumber() : typeof $BigInt !== "undefined" && options.longs === $BigInt ? long.toBigInt() : long;
                } else
                    object.stones = options.longs === $String ? "0" : typeof $BigInt !== "undefined" && options.longs === $BigInt ? $BigInt("0") : 0;
                if ($util.Long) {
                    let long = new $util.Long(0, 0, false);
                    object.talentPoints = options.longs === $String ? long.toString() : options.longs === $Number ? long.toNumber() : typeof $BigInt !== "undefined" && options.longs === $BigInt ? long.toBigInt() : long;
                } else
                    object.talentPoints = options.longs === $String ? "0" : typeof $BigInt !== "undefined" && options.longs === $BigInt ? $BigInt("0") : 0;
            }
            if (message.gold != null && $Object.hasOwnProperty.call(message, "gold"))
                if (typeof $BigInt !== "undefined" && options.longs === $BigInt)
                    object.gold = typeof message.gold === "number" ? $BigInt(message.gold) : $util.Long.fromBits(message.gold.low >>> 0, message.gold.high >>> 0, false).toBigInt();
                else if (typeof message.gold === "number")
                    object.gold = options.longs === $String ? $String(message.gold) : message.gold;
                else
                    object.gold = options.longs === $String ? $util.Long.prototype.toString.call(message.gold) : options.longs === $Number ? new $util.LongBits(message.gold.low >>> 0, message.gold.high >>> 0).toNumber() : message.gold;
            if (message.stones != null && $Object.hasOwnProperty.call(message, "stones"))
                if (typeof $BigInt !== "undefined" && options.longs === $BigInt)
                    object.stones = typeof message.stones === "number" ? $BigInt(message.stones) : $util.Long.fromBits(message.stones.low >>> 0, message.stones.high >>> 0, false).toBigInt();
                else if (typeof message.stones === "number")
                    object.stones = options.longs === $String ? $String(message.stones) : message.stones;
                else
                    object.stones = options.longs === $String ? $util.Long.prototype.toString.call(message.stones) : options.longs === $Number ? new $util.LongBits(message.stones.low >>> 0, message.stones.high >>> 0).toNumber() : message.stones;
            if (message.talentPoints != null && $Object.hasOwnProperty.call(message, "talentPoints"))
                if (typeof $BigInt !== "undefined" && options.longs === $BigInt)
                    object.talentPoints = typeof message.talentPoints === "number" ? $BigInt(message.talentPoints) : $util.Long.fromBits(message.talentPoints.low >>> 0, message.talentPoints.high >>> 0, false).toBigInt();
                else if (typeof message.talentPoints === "number")
                    object.talentPoints = options.longs === $String ? $String(message.talentPoints) : message.talentPoints;
                else
                    object.talentPoints = options.longs === $String ? $util.Long.prototype.toString.call(message.talentPoints) : options.longs === $Number ? new $util.LongBits(message.talentPoints.low >>> 0, message.talentPoints.high >>> 0).toNumber() : message.talentPoints;
            return object;
        };

        /**
         * Converts this UserDeltaPatch to JSON.
         * @function toJSON
         * @memberof realtime.UserDeltaPatch
         * @instance
         * @returns {Object.<string,*>} JSON object
         */
        UserDeltaPatch.prototype.toJSON = function() {
            return UserDeltaPatch.toObject(this, $protobuf.util.toJSONOptions);
        };

        /**
         * Gets the type url for UserDeltaPatch
         * @function getTypeUrl
         * @memberof realtime.UserDeltaPatch
         * @static
         * @param {string} [prefix] Custom type url prefix, defaults to `"type.googleapis.com"`
         * @returns {string} The type url
         */
        UserDeltaPatch.getTypeUrl = function(prefix) {
            if (prefix === $undefined)
                prefix = "type.googleapis.com";
            return prefix + "/realtime.UserDeltaPatch";
        };

        return UserDeltaPatch;
    })();

    realtime.ButtonRef = (function() {

        /**
         * Properties of a ButtonRef.
         * @typedef {Object} realtime.ButtonRef.$Properties
         * @property {string|null} [key] ButtonRef key
         * @property {Array.<Uint8Array>} [$unknowns] Unknown fields preserved while decoding when enabled
         */

        /**
         * Properties of a ButtonRef.
         * @memberof realtime
         * @interface IButtonRef
         * @augments realtime.ButtonRef.$Properties
         * @deprecated Use realtime.ButtonRef.$Properties instead.
         */

        /**
         * Shape of a ButtonRef.
         * @typedef {realtime.ButtonRef.$Properties} realtime.ButtonRef.$Shape
         */

        /**
         * Constructs a new ButtonRef.
         * @memberof realtime
         * @classdesc Represents a ButtonRef.
         * @constructor
         * @param {realtime.ButtonRef.$Properties=} [properties] Properties to set
         * @property {Array.<Uint8Array>} [$unknowns] Unknown fields preserved while decoding when enabled
         */
        const ButtonRef = function (properties) {
            if (properties)
                for (let keys = $Object.keys(properties), i = 0; i < keys.length; ++i)
                    if (properties[keys[i]] != null && keys[i] !== "__proto__")
                        this[keys[i]] = properties[keys[i]];
        };

        /**
         * ButtonRef key.
         * @member {string} key
         * @memberof realtime.ButtonRef
         * @instance
         */
        ButtonRef.prototype.key = "";

        /**
         * Creates a new ButtonRef instance using the specified properties.
         * @function create
         * @memberof realtime.ButtonRef
         * @static
         * @param {realtime.ButtonRef.$Properties=} [properties] Properties to set
         * @returns {realtime.ButtonRef} ButtonRef instance
         * @type {{
         *   (properties: realtime.ButtonRef.$Shape): realtime.ButtonRef & realtime.ButtonRef.$Shape;
         *   (properties?: realtime.ButtonRef.$Properties): realtime.ButtonRef;
         * }}
         */
        ButtonRef.create = function(properties) {
            return new ButtonRef(properties);
        };

        /**
         * Encodes the specified ButtonRef message. Does not implicitly {@link realtime.ButtonRef.verify|verify} messages.
         * @function encode
         * @memberof realtime.ButtonRef
         * @static
         * @param {realtime.ButtonRef.$Properties} message ButtonRef message or plain object to encode
         * @param {$protobuf.Writer} [writer] Writer to encode to
         * @returns {$protobuf.Writer} Writer
         */
        ButtonRef.encode = function (message, writer, _depth) {
            if (!writer)
                writer = $Writer.create();
            if (_depth === $undefined)
                _depth = 0;
            if (_depth > $util.recursionLimit)
                throw $Error("max depth exceeded");
            if (message.key != null && $Object.hasOwnProperty.call(message, "key") && message.key !== "")
                writer.uint32(/* id 1, wireType 2 =*/10).string(message.key);
            if (message.$unknowns != null && $Object.hasOwnProperty.call(message, "$unknowns"))
                for (let i = 0; i < message.$unknowns.length; ++i)
                    writer.raw(message.$unknowns[i]);
            return writer;
        };

        /**
         * Encodes the specified ButtonRef message, length delimited. Does not implicitly {@link realtime.ButtonRef.verify|verify} messages.
         * @function encodeDelimited
         * @memberof realtime.ButtonRef
         * @static
         * @param {realtime.ButtonRef.$Properties} message ButtonRef message or plain object to encode
         * @param {$protobuf.Writer} [writer] Writer to encode to
         * @returns {$protobuf.Writer} Writer
         */
        ButtonRef.encodeDelimited = function(message, writer) {
            return this.encode(message, (writer || $Writer.create()).fork()).ldelim();
        };

        /**
         * Decodes a ButtonRef message from the specified reader or buffer.
         * @function decode
         * @memberof realtime.ButtonRef
         * @static
         * @param {$protobuf.Reader|Uint8Array} reader Reader or buffer to decode from
         * @param {number} [length] Message length if known beforehand
         * @returns {realtime.ButtonRef & realtime.ButtonRef.$Shape} ButtonRef
         * @throws {Error} If the payload is not a reader or valid buffer
         * @throws {$protobuf.util.ProtocolError} If required fields are missing
         */
        ButtonRef.decode = function (reader, length, _end, _depth, _target) {
            if (!(reader instanceof $Reader))
                reader = $Reader.create(reader);
            if (_depth === $undefined)
                _depth = 0;
            if (_depth > $Reader.recursionLimit)
                throw $Error("max depth exceeded");
            let end, message, value;
            if (length === $undefined)
                end = reader.len;
            else {
                end = reader.pos + length;
                if (end > reader.len)
                    throw $RangeError("index out of range");
                length = reader.len;
                reader.len = end;
            }
            message = _target || new $root.realtime.ButtonRef();
            while (reader.pos < end) {
                let start = reader.pos;
                let tag = reader.tag();
                if (tag === _end) {
                    _end = $undefined;
                    break;
                }
                let wireType = tag & 7;
                switch (tag >>>= 3) {
                case 1: {
                        if (wireType !== 2)
                            break;
                        if ((value = reader.stringVerify()).length)
                            message.key = value;
                        else
                            delete message.key;
                        continue;
                    }
                }
                reader.skipType(wireType, _depth, tag);
                if (!reader.discardUnknown) {
                    $util.makeProp(message, "$unknowns", false);
                    (message.$unknowns || (message.$unknowns = [])).push(reader.raw(start, reader.pos));
                }
            }
            if (length !== $undefined) {
                if (reader.pos !== end)
                    throw $RangeError("index out of range");
                reader.len = length;
            }
            if (_end !== $undefined)
                throw $Error("missing end group");
            return message;
        };

        /**
         * Decodes a ButtonRef message from the specified reader or buffer, length delimited.
         * @function decodeDelimited
         * @memberof realtime.ButtonRef
         * @static
         * @param {$protobuf.Reader|Uint8Array} reader Reader or buffer to decode from
         * @returns {realtime.ButtonRef & realtime.ButtonRef.$Shape} ButtonRef
         * @throws {Error} If the payload is not a reader or valid buffer
         * @throws {$protobuf.util.ProtocolError} If required fields are missing
         */
        ButtonRef.decodeDelimited = function(reader) {
            if (!(reader instanceof $Reader))
                reader = new $Reader(reader);
            return this.decode(reader, reader.size());
        };

        /**
         * Verifies a ButtonRef message.
         * @function verify
         * @memberof realtime.ButtonRef
         * @static
         * @param {Object.<string,*>} message Plain object to verify
         * @returns {string|null} `null` if valid, otherwise the reason why it is not
         */
        ButtonRef.verify = function (message, _depth) {
            if (typeof message !== "object" || message === null)
                return "object expected";
            if (_depth === $undefined)
                _depth = 0;
            if (_depth > $util.recursionLimit)
                return "max depth exceeded";
            if (message.key != null && $Object.hasOwnProperty.call(message, "key"))
                if (!$util.isString(message.key))
                    return "key: string expected";
            return null;
        };

        /**
         * Creates a ButtonRef message from a plain object. Also converts values to their respective internal types.
         * @function fromObject
         * @memberof realtime.ButtonRef
         * @static
         * @param {Object.<string,*>} object Plain object
         * @returns {realtime.ButtonRef} ButtonRef
         */
        ButtonRef.fromObject = function (object, _depth) {
            if (object instanceof $root.realtime.ButtonRef)
                return object;
            if (!$util.isObject(object))
                throw $TypeError(".realtime.ButtonRef: object expected");
            if (_depth === $undefined)
                _depth = 0;
            if (_depth > $util.recursionLimit)
                throw $Error("max depth exceeded");
            let message = new $root.realtime.ButtonRef();
            if (object.key != null)
                if (typeof object.key !== "string" || object.key.length)
                    message.key = $String(object.key);
            return message;
        };

        /**
         * Creates a plain object from a ButtonRef message. Also converts values to other types if specified.
         * @function toObject
         * @memberof realtime.ButtonRef
         * @static
         * @param {realtime.ButtonRef} message ButtonRef
         * @param {$protobuf.IConversionOptions} [options] Conversion options
         * @returns {Object.<string,*>} Plain object
         */
        ButtonRef.toObject = function (message, options, _depth) {
            if (!options)
                options = {};
            if (_depth === $undefined)
                _depth = 0;
            if (_depth > $util.recursionLimit)
                throw $Error("max depth exceeded");
            let object = {};
            if (options.defaults)
                object.key = "";
            if (message.key != null && $Object.hasOwnProperty.call(message, "key"))
                object.key = message.key;
            return object;
        };

        /**
         * Converts this ButtonRef to JSON.
         * @function toJSON
         * @memberof realtime.ButtonRef
         * @instance
         * @returns {Object.<string,*>} JSON object
         */
        ButtonRef.prototype.toJSON = function() {
            return ButtonRef.toObject(this, $protobuf.util.toJSONOptions);
        };

        /**
         * Gets the type url for ButtonRef
         * @function getTypeUrl
         * @memberof realtime.ButtonRef
         * @static
         * @param {string} [prefix] Custom type url prefix, defaults to `"type.googleapis.com"`
         * @returns {string} The type url
         */
        ButtonRef.getTypeUrl = function(prefix) {
            if (prefix === $undefined)
                prefix = "type.googleapis.com";
            return prefix + "/realtime.ButtonRef";
        };

        return ButtonRef;
    })();

    realtime.PublicDelta = (function() {

        /**
         * Properties of a PublicDelta.
         * @typedef {Object} realtime.PublicDelta.$Properties
         * @property {number|Long|null} [totalVotes] PublicDelta totalVotes
         * @property {Array.<realtime.LeaderboardEntry.$Properties>|null} [leaderboard] PublicDelta leaderboard
         * @property {string|null} [roomId] PublicDelta roomId
         * @property {realtime.Boss.$Properties|null} [boss] PublicDelta boss
         * @property {Array.<realtime.BossLeaderboardEntry.$Properties>|null} [bossLeaderboard] PublicDelta bossLeaderboard
         * @property {string|null} [announcementVersion] PublicDelta announcementVersion
         * @property {Array.<Uint8Array>} [$unknowns] Unknown fields preserved while decoding when enabled
         */

        /**
         * Properties of a PublicDelta.
         * @memberof realtime
         * @interface IPublicDelta
         * @augments realtime.PublicDelta.$Properties
         * @deprecated Use realtime.PublicDelta.$Properties instead.
         */

        /**
         * Shape of a PublicDelta.
         * @typedef {realtime.PublicDelta.$Properties} realtime.PublicDelta.$Shape
         */

        /**
         * Constructs a new PublicDelta.
         * @memberof realtime
         * @classdesc Represents a PublicDelta.
         * @constructor
         * @param {realtime.PublicDelta.$Properties=} [properties] Properties to set
         * @property {Array.<Uint8Array>} [$unknowns] Unknown fields preserved while decoding when enabled
         */
        const PublicDelta = function (properties) {
            this.leaderboard = [];
            this.bossLeaderboard = [];
            if (properties)
                for (let keys = $Object.keys(properties), i = 0; i < keys.length; ++i)
                    if (properties[keys[i]] != null && keys[i] !== "__proto__")
                        this[keys[i]] = properties[keys[i]];
        };

        /**
         * PublicDelta totalVotes.
         * @member {number|Long} totalVotes
         * @memberof realtime.PublicDelta
         * @instance
         */
        PublicDelta.prototype.totalVotes = $util.Long ? $util.Long.fromBits(0,0,false) : 0;

        /**
         * PublicDelta leaderboard.
         * @member {Array.<realtime.LeaderboardEntry.$Properties>} leaderboard
         * @memberof realtime.PublicDelta
         * @instance
         */
        PublicDelta.prototype.leaderboard = $util.emptyArray;

        /**
         * PublicDelta roomId.
         * @member {string} roomId
         * @memberof realtime.PublicDelta
         * @instance
         */
        PublicDelta.prototype.roomId = "";

        /**
         * PublicDelta boss.
         * @member {realtime.Boss.$Properties|null|undefined} boss
         * @memberof realtime.PublicDelta
         * @instance
         */
        PublicDelta.prototype.boss = null;

        /**
         * PublicDelta bossLeaderboard.
         * @member {Array.<realtime.BossLeaderboardEntry.$Properties>} bossLeaderboard
         * @memberof realtime.PublicDelta
         * @instance
         */
        PublicDelta.prototype.bossLeaderboard = $util.emptyArray;

        /**
         * PublicDelta announcementVersion.
         * @member {string} announcementVersion
         * @memberof realtime.PublicDelta
         * @instance
         */
        PublicDelta.prototype.announcementVersion = "";

        /**
         * Creates a new PublicDelta instance using the specified properties.
         * @function create
         * @memberof realtime.PublicDelta
         * @static
         * @param {realtime.PublicDelta.$Properties=} [properties] Properties to set
         * @returns {realtime.PublicDelta} PublicDelta instance
         * @type {{
         *   (properties: realtime.PublicDelta.$Shape): realtime.PublicDelta & realtime.PublicDelta.$Shape;
         *   (properties?: realtime.PublicDelta.$Properties): realtime.PublicDelta;
         * }}
         */
        PublicDelta.create = function(properties) {
            return new PublicDelta(properties);
        };

        /**
         * Encodes the specified PublicDelta message. Does not implicitly {@link realtime.PublicDelta.verify|verify} messages.
         * @function encode
         * @memberof realtime.PublicDelta
         * @static
         * @param {realtime.PublicDelta.$Properties} message PublicDelta message or plain object to encode
         * @param {$protobuf.Writer} [writer] Writer to encode to
         * @returns {$protobuf.Writer} Writer
         */
        PublicDelta.encode = function (message, writer, _depth) {
            if (!writer)
                writer = $Writer.create();
            if (_depth === $undefined)
                _depth = 0;
            if (_depth > $util.recursionLimit)
                throw $Error("max depth exceeded");
            if (message.totalVotes != null && $Object.hasOwnProperty.call(message, "totalVotes") && (typeof message.totalVotes === "object" ? message.totalVotes.low || message.totalVotes.high : message.totalVotes !== 0))
                writer.uint32(/* id 1, wireType 0 =*/8).int64(message.totalVotes);
            if (message.leaderboard != null && message.leaderboard.length)
                for (let i = 0; i < message.leaderboard.length; ++i)
                    $root.realtime.LeaderboardEntry.encode(message.leaderboard[i], writer.uint32(/* id 2, wireType 2 =*/18).fork(), _depth + 1).ldelim();
            if (message.roomId != null && $Object.hasOwnProperty.call(message, "roomId") && message.roomId !== "")
                writer.uint32(/* id 3, wireType 2 =*/26).string(message.roomId);
            if (message.boss != null && $Object.hasOwnProperty.call(message, "boss"))
                $root.realtime.Boss.encode(message.boss, writer.uint32(/* id 4, wireType 2 =*/34).fork(), _depth + 1).ldelim();
            if (message.bossLeaderboard != null && message.bossLeaderboard.length)
                for (let i = 0; i < message.bossLeaderboard.length; ++i)
                    $root.realtime.BossLeaderboardEntry.encode(message.bossLeaderboard[i], writer.uint32(/* id 5, wireType 2 =*/42).fork(), _depth + 1).ldelim();
            if (message.announcementVersion != null && $Object.hasOwnProperty.call(message, "announcementVersion") && message.announcementVersion !== "")
                writer.uint32(/* id 6, wireType 2 =*/50).string(message.announcementVersion);
            if (message.$unknowns != null && $Object.hasOwnProperty.call(message, "$unknowns"))
                for (let i = 0; i < message.$unknowns.length; ++i)
                    writer.raw(message.$unknowns[i]);
            return writer;
        };

        /**
         * Encodes the specified PublicDelta message, length delimited. Does not implicitly {@link realtime.PublicDelta.verify|verify} messages.
         * @function encodeDelimited
         * @memberof realtime.PublicDelta
         * @static
         * @param {realtime.PublicDelta.$Properties} message PublicDelta message or plain object to encode
         * @param {$protobuf.Writer} [writer] Writer to encode to
         * @returns {$protobuf.Writer} Writer
         */
        PublicDelta.encodeDelimited = function(message, writer) {
            return this.encode(message, (writer || $Writer.create()).fork()).ldelim();
        };

        /**
         * Decodes a PublicDelta message from the specified reader or buffer.
         * @function decode
         * @memberof realtime.PublicDelta
         * @static
         * @param {$protobuf.Reader|Uint8Array} reader Reader or buffer to decode from
         * @param {number} [length] Message length if known beforehand
         * @returns {realtime.PublicDelta & realtime.PublicDelta.$Shape} PublicDelta
         * @throws {Error} If the payload is not a reader or valid buffer
         * @throws {$protobuf.util.ProtocolError} If required fields are missing
         */
        PublicDelta.decode = function (reader, length, _end, _depth, _target) {
            if (!(reader instanceof $Reader))
                reader = $Reader.create(reader);
            if (_depth === $undefined)
                _depth = 0;
            if (_depth > $Reader.recursionLimit)
                throw $Error("max depth exceeded");
            let end, message, value;
            if (length === $undefined)
                end = reader.len;
            else {
                end = reader.pos + length;
                if (end > reader.len)
                    throw $RangeError("index out of range");
                length = reader.len;
                reader.len = end;
            }
            message = _target || new $root.realtime.PublicDelta();
            while (reader.pos < end) {
                let start = reader.pos;
                let tag = reader.tag();
                if (tag === _end) {
                    _end = $undefined;
                    break;
                }
                let wireType = tag & 7;
                switch (tag >>>= 3) {
                case 1: {
                        if (wireType !== 0)
                            break;
                        if (typeof (value = reader.int64()) === "object" ? value.low || value.high : value !== 0)
                            message.totalVotes = value;
                        else
                            delete message.totalVotes;
                        continue;
                    }
                case 2: {
                        if (wireType !== 2)
                            break;
                        if (!(message.leaderboard && message.leaderboard.length))
                            message.leaderboard = [];
                        message.leaderboard.push($root.realtime.LeaderboardEntry.decode(reader, reader.size(), $undefined, _depth + 1));
                        continue;
                    }
                case 3: {
                        if (wireType !== 2)
                            break;
                        if ((value = reader.stringVerify()).length)
                            message.roomId = value;
                        else
                            delete message.roomId;
                        continue;
                    }
                case 4: {
                        if (wireType !== 2)
                            break;
                        message.boss = $root.realtime.Boss.decode(reader, reader.size(), $undefined, _depth + 1, message.boss);
                        continue;
                    }
                case 5: {
                        if (wireType !== 2)
                            break;
                        if (!(message.bossLeaderboard && message.bossLeaderboard.length))
                            message.bossLeaderboard = [];
                        message.bossLeaderboard.push($root.realtime.BossLeaderboardEntry.decode(reader, reader.size(), $undefined, _depth + 1));
                        continue;
                    }
                case 6: {
                        if (wireType !== 2)
                            break;
                        if ((value = reader.stringVerify()).length)
                            message.announcementVersion = value;
                        else
                            delete message.announcementVersion;
                        continue;
                    }
                }
                reader.skipType(wireType, _depth, tag);
                if (!reader.discardUnknown) {
                    $util.makeProp(message, "$unknowns", false);
                    (message.$unknowns || (message.$unknowns = [])).push(reader.raw(start, reader.pos));
                }
            }
            if (length !== $undefined) {
                if (reader.pos !== end)
                    throw $RangeError("index out of range");
                reader.len = length;
            }
            if (_end !== $undefined)
                throw $Error("missing end group");
            return message;
        };

        /**
         * Decodes a PublicDelta message from the specified reader or buffer, length delimited.
         * @function decodeDelimited
         * @memberof realtime.PublicDelta
         * @static
         * @param {$protobuf.Reader|Uint8Array} reader Reader or buffer to decode from
         * @returns {realtime.PublicDelta & realtime.PublicDelta.$Shape} PublicDelta
         * @throws {Error} If the payload is not a reader or valid buffer
         * @throws {$protobuf.util.ProtocolError} If required fields are missing
         */
        PublicDelta.decodeDelimited = function(reader) {
            if (!(reader instanceof $Reader))
                reader = new $Reader(reader);
            return this.decode(reader, reader.size());
        };

        /**
         * Verifies a PublicDelta message.
         * @function verify
         * @memberof realtime.PublicDelta
         * @static
         * @param {Object.<string,*>} message Plain object to verify
         * @returns {string|null} `null` if valid, otherwise the reason why it is not
         */
        PublicDelta.verify = function (message, _depth) {
            if (typeof message !== "object" || message === null)
                return "object expected";
            if (_depth === $undefined)
                _depth = 0;
            if (_depth > $util.recursionLimit)
                return "max depth exceeded";
            if (message.totalVotes != null && $Object.hasOwnProperty.call(message, "totalVotes"))
                if (!$util.isInteger(message.totalVotes) && !(message.totalVotes && $util.isInteger(message.totalVotes.low) && $util.isInteger(message.totalVotes.high)))
                    return "totalVotes: integer|Long expected";
            if (message.leaderboard != null && $Object.hasOwnProperty.call(message, "leaderboard")) {
                if (!$Array.isArray(message.leaderboard))
                    return "leaderboard: array expected";
                for (let i = 0; i < message.leaderboard.length; ++i) {
                    let error = $root.realtime.LeaderboardEntry.verify(message.leaderboard[i], _depth + 1);
                    if (error)
                        return "leaderboard." + error;
                }
            }
            if (message.roomId != null && $Object.hasOwnProperty.call(message, "roomId"))
                if (!$util.isString(message.roomId))
                    return "roomId: string expected";
            if (message.boss != null && $Object.hasOwnProperty.call(message, "boss")) {
                let error = $root.realtime.Boss.verify(message.boss, _depth + 1);
                if (error)
                    return "boss." + error;
            }
            if (message.bossLeaderboard != null && $Object.hasOwnProperty.call(message, "bossLeaderboard")) {
                if (!$Array.isArray(message.bossLeaderboard))
                    return "bossLeaderboard: array expected";
                for (let i = 0; i < message.bossLeaderboard.length; ++i) {
                    let error = $root.realtime.BossLeaderboardEntry.verify(message.bossLeaderboard[i], _depth + 1);
                    if (error)
                        return "bossLeaderboard." + error;
                }
            }
            if (message.announcementVersion != null && $Object.hasOwnProperty.call(message, "announcementVersion"))
                if (!$util.isString(message.announcementVersion))
                    return "announcementVersion: string expected";
            return null;
        };

        /**
         * Creates a PublicDelta message from a plain object. Also converts values to their respective internal types.
         * @function fromObject
         * @memberof realtime.PublicDelta
         * @static
         * @param {Object.<string,*>} object Plain object
         * @returns {realtime.PublicDelta} PublicDelta
         */
        PublicDelta.fromObject = function (object, _depth) {
            if (object instanceof $root.realtime.PublicDelta)
                return object;
            if (!$util.isObject(object))
                throw $TypeError(".realtime.PublicDelta: object expected");
            if (_depth === $undefined)
                _depth = 0;
            if (_depth > $util.recursionLimit)
                throw $Error("max depth exceeded");
            let message = new $root.realtime.PublicDelta();
            if (object.totalVotes != null)
                if (typeof object.totalVotes === "object" ? object.totalVotes.low || object.totalVotes.high : $Number(object.totalVotes) !== 0)
                    if ($util.Long)
                        message.totalVotes = $util.Long.fromValue(object.totalVotes, false);
                    else if (typeof object.totalVotes === "string")
                        message.totalVotes = $parseInt(object.totalVotes, 10);
                    else if (typeof object.totalVotes === "number")
                        message.totalVotes = object.totalVotes;
                    else if (typeof object.totalVotes === "object")
                        message.totalVotes = new $util.LongBits(object.totalVotes.low >>> 0, object.totalVotes.high >>> 0).toNumber();
            if (object.leaderboard) {
                if (!$Array.isArray(object.leaderboard))
                    throw $TypeError(".realtime.PublicDelta.leaderboard: array expected");
                message.leaderboard = $Array(object.leaderboard.length);
                for (let i = 0; i < object.leaderboard.length; ++i) {
                    if (!$util.isObject(object.leaderboard[i]))
                        throw $TypeError(".realtime.PublicDelta.leaderboard: object expected");
                    message.leaderboard[i] = $root.realtime.LeaderboardEntry.fromObject(object.leaderboard[i], _depth + 1);
                }
            }
            if (object.roomId != null)
                if (typeof object.roomId !== "string" || object.roomId.length)
                    message.roomId = $String(object.roomId);
            if (object.boss != null) {
                if (!$util.isObject(object.boss))
                    throw $TypeError(".realtime.PublicDelta.boss: object expected");
                message.boss = $root.realtime.Boss.fromObject(object.boss, _depth + 1);
            }
            if (object.bossLeaderboard) {
                if (!$Array.isArray(object.bossLeaderboard))
                    throw $TypeError(".realtime.PublicDelta.bossLeaderboard: array expected");
                message.bossLeaderboard = $Array(object.bossLeaderboard.length);
                for (let i = 0; i < object.bossLeaderboard.length; ++i) {
                    if (!$util.isObject(object.bossLeaderboard[i]))
                        throw $TypeError(".realtime.PublicDelta.bossLeaderboard: object expected");
                    message.bossLeaderboard[i] = $root.realtime.BossLeaderboardEntry.fromObject(object.bossLeaderboard[i], _depth + 1);
                }
            }
            if (object.announcementVersion != null)
                if (typeof object.announcementVersion !== "string" || object.announcementVersion.length)
                    message.announcementVersion = $String(object.announcementVersion);
            return message;
        };

        /**
         * Creates a plain object from a PublicDelta message. Also converts values to other types if specified.
         * @function toObject
         * @memberof realtime.PublicDelta
         * @static
         * @param {realtime.PublicDelta} message PublicDelta
         * @param {$protobuf.IConversionOptions} [options] Conversion options
         * @returns {Object.<string,*>} Plain object
         */
        PublicDelta.toObject = function (message, options, _depth) {
            if (!options)
                options = {};
            if (_depth === $undefined)
                _depth = 0;
            if (_depth > $util.recursionLimit)
                throw $Error("max depth exceeded");
            let object = {};
            if (options.arrays || options.defaults) {
                object.leaderboard = [];
                object.bossLeaderboard = [];
            }
            if (options.defaults) {
                if ($util.Long) {
                    let long = new $util.Long(0, 0, false);
                    object.totalVotes = options.longs === $String ? long.toString() : options.longs === $Number ? long.toNumber() : typeof $BigInt !== "undefined" && options.longs === $BigInt ? long.toBigInt() : long;
                } else
                    object.totalVotes = options.longs === $String ? "0" : typeof $BigInt !== "undefined" && options.longs === $BigInt ? $BigInt("0") : 0;
                object.roomId = "";
                object.boss = null;
                object.announcementVersion = "";
            }
            if (message.totalVotes != null && $Object.hasOwnProperty.call(message, "totalVotes"))
                if (typeof $BigInt !== "undefined" && options.longs === $BigInt)
                    object.totalVotes = typeof message.totalVotes === "number" ? $BigInt(message.totalVotes) : $util.Long.fromBits(message.totalVotes.low >>> 0, message.totalVotes.high >>> 0, false).toBigInt();
                else if (typeof message.totalVotes === "number")
                    object.totalVotes = options.longs === $String ? $String(message.totalVotes) : message.totalVotes;
                else
                    object.totalVotes = options.longs === $String ? $util.Long.prototype.toString.call(message.totalVotes) : options.longs === $Number ? new $util.LongBits(message.totalVotes.low >>> 0, message.totalVotes.high >>> 0).toNumber() : message.totalVotes;
            if (message.leaderboard && message.leaderboard.length) {
                object.leaderboard = $Array(message.leaderboard.length);
                for (let j = 0; j < message.leaderboard.length; ++j)
                    object.leaderboard[j] = $root.realtime.LeaderboardEntry.toObject(message.leaderboard[j], options, _depth + 1);
            }
            if (message.roomId != null && $Object.hasOwnProperty.call(message, "roomId"))
                object.roomId = message.roomId;
            if (message.boss != null && $Object.hasOwnProperty.call(message, "boss"))
                object.boss = $root.realtime.Boss.toObject(message.boss, options, _depth + 1);
            if (message.bossLeaderboard && message.bossLeaderboard.length) {
                object.bossLeaderboard = $Array(message.bossLeaderboard.length);
                for (let j = 0; j < message.bossLeaderboard.length; ++j)
                    object.bossLeaderboard[j] = $root.realtime.BossLeaderboardEntry.toObject(message.bossLeaderboard[j], options, _depth + 1);
            }
            if (message.announcementVersion != null && $Object.hasOwnProperty.call(message, "announcementVersion"))
                object.announcementVersion = message.announcementVersion;
            return object;
        };

        /**
         * Converts this PublicDelta to JSON.
         * @function toJSON
         * @memberof realtime.PublicDelta
         * @instance
         * @returns {Object.<string,*>} JSON object
         */
        PublicDelta.prototype.toJSON = function() {
            return PublicDelta.toObject(this, $protobuf.util.toJSONOptions);
        };

        /**
         * Gets the type url for PublicDelta
         * @function getTypeUrl
         * @memberof realtime.PublicDelta
         * @static
         * @param {string} [prefix] Custom type url prefix, defaults to `"type.googleapis.com"`
         * @returns {string} The type url
         */
        PublicDelta.getTypeUrl = function(prefix) {
            if (prefix === $undefined)
                prefix = "type.googleapis.com";
            return prefix + "/realtime.PublicDelta";
        };

        return PublicDelta;
    })();

    realtime.PublicMeta = (function() {

        /**
         * Properties of a PublicMeta.
         * @typedef {Object} realtime.PublicMeta.$Properties
         * @property {Array.<realtime.LeaderboardEntry.$Properties>|null} [leaderboard] PublicMeta leaderboard
         * @property {Array.<realtime.BossLeaderboardEntry.$Properties>|null} [bossLeaderboard] PublicMeta bossLeaderboard
         * @property {string|null} [announcementVersion] PublicMeta announcementVersion
         * @property {Array.<Uint8Array>} [$unknowns] Unknown fields preserved while decoding when enabled
         */

        /**
         * Properties of a PublicMeta.
         * @memberof realtime
         * @interface IPublicMeta
         * @augments realtime.PublicMeta.$Properties
         * @deprecated Use realtime.PublicMeta.$Properties instead.
         */

        /**
         * Shape of a PublicMeta.
         * @typedef {realtime.PublicMeta.$Properties} realtime.PublicMeta.$Shape
         */

        /**
         * Constructs a new PublicMeta.
         * @memberof realtime
         * @classdesc Represents a PublicMeta.
         * @constructor
         * @param {realtime.PublicMeta.$Properties=} [properties] Properties to set
         * @property {Array.<Uint8Array>} [$unknowns] Unknown fields preserved while decoding when enabled
         */
        const PublicMeta = function (properties) {
            this.leaderboard = [];
            this.bossLeaderboard = [];
            if (properties)
                for (let keys = $Object.keys(properties), i = 0; i < keys.length; ++i)
                    if (properties[keys[i]] != null && keys[i] !== "__proto__")
                        this[keys[i]] = properties[keys[i]];
        };

        /**
         * PublicMeta leaderboard.
         * @member {Array.<realtime.LeaderboardEntry.$Properties>} leaderboard
         * @memberof realtime.PublicMeta
         * @instance
         */
        PublicMeta.prototype.leaderboard = $util.emptyArray;

        /**
         * PublicMeta bossLeaderboard.
         * @member {Array.<realtime.BossLeaderboardEntry.$Properties>} bossLeaderboard
         * @memberof realtime.PublicMeta
         * @instance
         */
        PublicMeta.prototype.bossLeaderboard = $util.emptyArray;

        /**
         * PublicMeta announcementVersion.
         * @member {string} announcementVersion
         * @memberof realtime.PublicMeta
         * @instance
         */
        PublicMeta.prototype.announcementVersion = "";

        /**
         * Creates a new PublicMeta instance using the specified properties.
         * @function create
         * @memberof realtime.PublicMeta
         * @static
         * @param {realtime.PublicMeta.$Properties=} [properties] Properties to set
         * @returns {realtime.PublicMeta} PublicMeta instance
         * @type {{
         *   (properties: realtime.PublicMeta.$Shape): realtime.PublicMeta & realtime.PublicMeta.$Shape;
         *   (properties?: realtime.PublicMeta.$Properties): realtime.PublicMeta;
         * }}
         */
        PublicMeta.create = function(properties) {
            return new PublicMeta(properties);
        };

        /**
         * Encodes the specified PublicMeta message. Does not implicitly {@link realtime.PublicMeta.verify|verify} messages.
         * @function encode
         * @memberof realtime.PublicMeta
         * @static
         * @param {realtime.PublicMeta.$Properties} message PublicMeta message or plain object to encode
         * @param {$protobuf.Writer} [writer] Writer to encode to
         * @returns {$protobuf.Writer} Writer
         */
        PublicMeta.encode = function (message, writer, _depth) {
            if (!writer)
                writer = $Writer.create();
            if (_depth === $undefined)
                _depth = 0;
            if (_depth > $util.recursionLimit)
                throw $Error("max depth exceeded");
            if (message.leaderboard != null && message.leaderboard.length)
                for (let i = 0; i < message.leaderboard.length; ++i)
                    $root.realtime.LeaderboardEntry.encode(message.leaderboard[i], writer.uint32(/* id 1, wireType 2 =*/10).fork(), _depth + 1).ldelim();
            if (message.bossLeaderboard != null && message.bossLeaderboard.length)
                for (let i = 0; i < message.bossLeaderboard.length; ++i)
                    $root.realtime.BossLeaderboardEntry.encode(message.bossLeaderboard[i], writer.uint32(/* id 2, wireType 2 =*/18).fork(), _depth + 1).ldelim();
            if (message.announcementVersion != null && $Object.hasOwnProperty.call(message, "announcementVersion") && message.announcementVersion !== "")
                writer.uint32(/* id 3, wireType 2 =*/26).string(message.announcementVersion);
            if (message.$unknowns != null && $Object.hasOwnProperty.call(message, "$unknowns"))
                for (let i = 0; i < message.$unknowns.length; ++i)
                    writer.raw(message.$unknowns[i]);
            return writer;
        };

        /**
         * Encodes the specified PublicMeta message, length delimited. Does not implicitly {@link realtime.PublicMeta.verify|verify} messages.
         * @function encodeDelimited
         * @memberof realtime.PublicMeta
         * @static
         * @param {realtime.PublicMeta.$Properties} message PublicMeta message or plain object to encode
         * @param {$protobuf.Writer} [writer] Writer to encode to
         * @returns {$protobuf.Writer} Writer
         */
        PublicMeta.encodeDelimited = function(message, writer) {
            return this.encode(message, (writer || $Writer.create()).fork()).ldelim();
        };

        /**
         * Decodes a PublicMeta message from the specified reader or buffer.
         * @function decode
         * @memberof realtime.PublicMeta
         * @static
         * @param {$protobuf.Reader|Uint8Array} reader Reader or buffer to decode from
         * @param {number} [length] Message length if known beforehand
         * @returns {realtime.PublicMeta & realtime.PublicMeta.$Shape} PublicMeta
         * @throws {Error} If the payload is not a reader or valid buffer
         * @throws {$protobuf.util.ProtocolError} If required fields are missing
         */
        PublicMeta.decode = function (reader, length, _end, _depth, _target) {
            if (!(reader instanceof $Reader))
                reader = $Reader.create(reader);
            if (_depth === $undefined)
                _depth = 0;
            if (_depth > $Reader.recursionLimit)
                throw $Error("max depth exceeded");
            let end, message, value;
            if (length === $undefined)
                end = reader.len;
            else {
                end = reader.pos + length;
                if (end > reader.len)
                    throw $RangeError("index out of range");
                length = reader.len;
                reader.len = end;
            }
            message = _target || new $root.realtime.PublicMeta();
            while (reader.pos < end) {
                let start = reader.pos;
                let tag = reader.tag();
                if (tag === _end) {
                    _end = $undefined;
                    break;
                }
                let wireType = tag & 7;
                switch (tag >>>= 3) {
                case 1: {
                        if (wireType !== 2)
                            break;
                        if (!(message.leaderboard && message.leaderboard.length))
                            message.leaderboard = [];
                        message.leaderboard.push($root.realtime.LeaderboardEntry.decode(reader, reader.size(), $undefined, _depth + 1));
                        continue;
                    }
                case 2: {
                        if (wireType !== 2)
                            break;
                        if (!(message.bossLeaderboard && message.bossLeaderboard.length))
                            message.bossLeaderboard = [];
                        message.bossLeaderboard.push($root.realtime.BossLeaderboardEntry.decode(reader, reader.size(), $undefined, _depth + 1));
                        continue;
                    }
                case 3: {
                        if (wireType !== 2)
                            break;
                        if ((value = reader.stringVerify()).length)
                            message.announcementVersion = value;
                        else
                            delete message.announcementVersion;
                        continue;
                    }
                }
                reader.skipType(wireType, _depth, tag);
                if (!reader.discardUnknown) {
                    $util.makeProp(message, "$unknowns", false);
                    (message.$unknowns || (message.$unknowns = [])).push(reader.raw(start, reader.pos));
                }
            }
            if (length !== $undefined) {
                if (reader.pos !== end)
                    throw $RangeError("index out of range");
                reader.len = length;
            }
            if (_end !== $undefined)
                throw $Error("missing end group");
            return message;
        };

        /**
         * Decodes a PublicMeta message from the specified reader or buffer, length delimited.
         * @function decodeDelimited
         * @memberof realtime.PublicMeta
         * @static
         * @param {$protobuf.Reader|Uint8Array} reader Reader or buffer to decode from
         * @returns {realtime.PublicMeta & realtime.PublicMeta.$Shape} PublicMeta
         * @throws {Error} If the payload is not a reader or valid buffer
         * @throws {$protobuf.util.ProtocolError} If required fields are missing
         */
        PublicMeta.decodeDelimited = function(reader) {
            if (!(reader instanceof $Reader))
                reader = new $Reader(reader);
            return this.decode(reader, reader.size());
        };

        /**
         * Verifies a PublicMeta message.
         * @function verify
         * @memberof realtime.PublicMeta
         * @static
         * @param {Object.<string,*>} message Plain object to verify
         * @returns {string|null} `null` if valid, otherwise the reason why it is not
         */
        PublicMeta.verify = function (message, _depth) {
            if (typeof message !== "object" || message === null)
                return "object expected";
            if (_depth === $undefined)
                _depth = 0;
            if (_depth > $util.recursionLimit)
                return "max depth exceeded";
            if (message.leaderboard != null && $Object.hasOwnProperty.call(message, "leaderboard")) {
                if (!$Array.isArray(message.leaderboard))
                    return "leaderboard: array expected";
                for (let i = 0; i < message.leaderboard.length; ++i) {
                    let error = $root.realtime.LeaderboardEntry.verify(message.leaderboard[i], _depth + 1);
                    if (error)
                        return "leaderboard." + error;
                }
            }
            if (message.bossLeaderboard != null && $Object.hasOwnProperty.call(message, "bossLeaderboard")) {
                if (!$Array.isArray(message.bossLeaderboard))
                    return "bossLeaderboard: array expected";
                for (let i = 0; i < message.bossLeaderboard.length; ++i) {
                    let error = $root.realtime.BossLeaderboardEntry.verify(message.bossLeaderboard[i], _depth + 1);
                    if (error)
                        return "bossLeaderboard." + error;
                }
            }
            if (message.announcementVersion != null && $Object.hasOwnProperty.call(message, "announcementVersion"))
                if (!$util.isString(message.announcementVersion))
                    return "announcementVersion: string expected";
            return null;
        };

        /**
         * Creates a PublicMeta message from a plain object. Also converts values to their respective internal types.
         * @function fromObject
         * @memberof realtime.PublicMeta
         * @static
         * @param {Object.<string,*>} object Plain object
         * @returns {realtime.PublicMeta} PublicMeta
         */
        PublicMeta.fromObject = function (object, _depth) {
            if (object instanceof $root.realtime.PublicMeta)
                return object;
            if (!$util.isObject(object))
                throw $TypeError(".realtime.PublicMeta: object expected");
            if (_depth === $undefined)
                _depth = 0;
            if (_depth > $util.recursionLimit)
                throw $Error("max depth exceeded");
            let message = new $root.realtime.PublicMeta();
            if (object.leaderboard) {
                if (!$Array.isArray(object.leaderboard))
                    throw $TypeError(".realtime.PublicMeta.leaderboard: array expected");
                message.leaderboard = $Array(object.leaderboard.length);
                for (let i = 0; i < object.leaderboard.length; ++i) {
                    if (!$util.isObject(object.leaderboard[i]))
                        throw $TypeError(".realtime.PublicMeta.leaderboard: object expected");
                    message.leaderboard[i] = $root.realtime.LeaderboardEntry.fromObject(object.leaderboard[i], _depth + 1);
                }
            }
            if (object.bossLeaderboard) {
                if (!$Array.isArray(object.bossLeaderboard))
                    throw $TypeError(".realtime.PublicMeta.bossLeaderboard: array expected");
                message.bossLeaderboard = $Array(object.bossLeaderboard.length);
                for (let i = 0; i < object.bossLeaderboard.length; ++i) {
                    if (!$util.isObject(object.bossLeaderboard[i]))
                        throw $TypeError(".realtime.PublicMeta.bossLeaderboard: object expected");
                    message.bossLeaderboard[i] = $root.realtime.BossLeaderboardEntry.fromObject(object.bossLeaderboard[i], _depth + 1);
                }
            }
            if (object.announcementVersion != null)
                if (typeof object.announcementVersion !== "string" || object.announcementVersion.length)
                    message.announcementVersion = $String(object.announcementVersion);
            return message;
        };

        /**
         * Creates a plain object from a PublicMeta message. Also converts values to other types if specified.
         * @function toObject
         * @memberof realtime.PublicMeta
         * @static
         * @param {realtime.PublicMeta} message PublicMeta
         * @param {$protobuf.IConversionOptions} [options] Conversion options
         * @returns {Object.<string,*>} Plain object
         */
        PublicMeta.toObject = function (message, options, _depth) {
            if (!options)
                options = {};
            if (_depth === $undefined)
                _depth = 0;
            if (_depth > $util.recursionLimit)
                throw $Error("max depth exceeded");
            let object = {};
            if (options.arrays || options.defaults) {
                object.leaderboard = [];
                object.bossLeaderboard = [];
            }
            if (options.defaults)
                object.announcementVersion = "";
            if (message.leaderboard && message.leaderboard.length) {
                object.leaderboard = $Array(message.leaderboard.length);
                for (let j = 0; j < message.leaderboard.length; ++j)
                    object.leaderboard[j] = $root.realtime.LeaderboardEntry.toObject(message.leaderboard[j], options, _depth + 1);
            }
            if (message.bossLeaderboard && message.bossLeaderboard.length) {
                object.bossLeaderboard = $Array(message.bossLeaderboard.length);
                for (let j = 0; j < message.bossLeaderboard.length; ++j)
                    object.bossLeaderboard[j] = $root.realtime.BossLeaderboardEntry.toObject(message.bossLeaderboard[j], options, _depth + 1);
            }
            if (message.announcementVersion != null && $Object.hasOwnProperty.call(message, "announcementVersion"))
                object.announcementVersion = message.announcementVersion;
            return object;
        };

        /**
         * Converts this PublicMeta to JSON.
         * @function toJSON
         * @memberof realtime.PublicMeta
         * @instance
         * @returns {Object.<string,*>} JSON object
         */
        PublicMeta.prototype.toJSON = function() {
            return PublicMeta.toObject(this, $protobuf.util.toJSONOptions);
        };

        /**
         * Gets the type url for PublicMeta
         * @function getTypeUrl
         * @memberof realtime.PublicMeta
         * @static
         * @param {string} [prefix] Custom type url prefix, defaults to `"type.googleapis.com"`
         * @returns {string} The type url
         */
        PublicMeta.getTypeUrl = function(prefix) {
            if (prefix === $undefined)
                prefix = "type.googleapis.com";
            return prefix + "/realtime.PublicMeta";
        };

        return PublicMeta;
    })();

    realtime.BossPartStatic = (function() {

        /**
         * Properties of a BossPartStatic.
         * @typedef {Object} realtime.BossPartStatic.$Properties
         * @property {number|null} [x] BossPartStatic x
         * @property {number|null} [y] BossPartStatic y
         * @property {string|null} [type] BossPartStatic type
         * @property {string|null} [damageAffinity] BossPartStatic damageAffinity
         * @property {string|null} [displayName] BossPartStatic displayName
         * @property {string|null} [imagePath] BossPartStatic imagePath
         * @property {number|Long|null} [maxHp] BossPartStatic maxHp
         * @property {number|Long|null} [armor] BossPartStatic armor
         * @property {Array.<Uint8Array>} [$unknowns] Unknown fields preserved while decoding when enabled
         */

        /**
         * Properties of a BossPartStatic.
         * @memberof realtime
         * @interface IBossPartStatic
         * @augments realtime.BossPartStatic.$Properties
         * @deprecated Use realtime.BossPartStatic.$Properties instead.
         */

        /**
         * Shape of a BossPartStatic.
         * @typedef {realtime.BossPartStatic.$Properties} realtime.BossPartStatic.$Shape
         */

        /**
         * Constructs a new BossPartStatic.
         * @memberof realtime
         * @classdesc Represents a BossPartStatic.
         * @constructor
         * @param {realtime.BossPartStatic.$Properties=} [properties] Properties to set
         * @property {Array.<Uint8Array>} [$unknowns] Unknown fields preserved while decoding when enabled
         */
        const BossPartStatic = function (properties) {
            if (properties)
                for (let keys = $Object.keys(properties), i = 0; i < keys.length; ++i)
                    if (properties[keys[i]] != null && keys[i] !== "__proto__")
                        this[keys[i]] = properties[keys[i]];
        };

        /**
         * BossPartStatic x.
         * @member {number} x
         * @memberof realtime.BossPartStatic
         * @instance
         */
        BossPartStatic.prototype.x = 0;

        /**
         * BossPartStatic y.
         * @member {number} y
         * @memberof realtime.BossPartStatic
         * @instance
         */
        BossPartStatic.prototype.y = 0;

        /**
         * BossPartStatic type.
         * @member {string} type
         * @memberof realtime.BossPartStatic
         * @instance
         */
        BossPartStatic.prototype.type = "";

        /**
         * BossPartStatic damageAffinity.
         * @member {string} damageAffinity
         * @memberof realtime.BossPartStatic
         * @instance
         */
        BossPartStatic.prototype.damageAffinity = "";

        /**
         * BossPartStatic displayName.
         * @member {string} displayName
         * @memberof realtime.BossPartStatic
         * @instance
         */
        BossPartStatic.prototype.displayName = "";

        /**
         * BossPartStatic imagePath.
         * @member {string} imagePath
         * @memberof realtime.BossPartStatic
         * @instance
         */
        BossPartStatic.prototype.imagePath = "";

        /**
         * BossPartStatic maxHp.
         * @member {number|Long} maxHp
         * @memberof realtime.BossPartStatic
         * @instance
         */
        BossPartStatic.prototype.maxHp = $util.Long ? $util.Long.fromBits(0,0,false) : 0;

        /**
         * BossPartStatic armor.
         * @member {number|Long} armor
         * @memberof realtime.BossPartStatic
         * @instance
         */
        BossPartStatic.prototype.armor = $util.Long ? $util.Long.fromBits(0,0,false) : 0;

        /**
         * Creates a new BossPartStatic instance using the specified properties.
         * @function create
         * @memberof realtime.BossPartStatic
         * @static
         * @param {realtime.BossPartStatic.$Properties=} [properties] Properties to set
         * @returns {realtime.BossPartStatic} BossPartStatic instance
         * @type {{
         *   (properties: realtime.BossPartStatic.$Shape): realtime.BossPartStatic & realtime.BossPartStatic.$Shape;
         *   (properties?: realtime.BossPartStatic.$Properties): realtime.BossPartStatic;
         * }}
         */
        BossPartStatic.create = function(properties) {
            return new BossPartStatic(properties);
        };

        /**
         * Encodes the specified BossPartStatic message. Does not implicitly {@link realtime.BossPartStatic.verify|verify} messages.
         * @function encode
         * @memberof realtime.BossPartStatic
         * @static
         * @param {realtime.BossPartStatic.$Properties} message BossPartStatic message or plain object to encode
         * @param {$protobuf.Writer} [writer] Writer to encode to
         * @returns {$protobuf.Writer} Writer
         */
        BossPartStatic.encode = function (message, writer, _depth) {
            if (!writer)
                writer = $Writer.create();
            if (_depth === $undefined)
                _depth = 0;
            if (_depth > $util.recursionLimit)
                throw $Error("max depth exceeded");
            if (message.x != null && $Object.hasOwnProperty.call(message, "x") && message.x !== 0)
                writer.uint32(/* id 1, wireType 0 =*/8).int32(message.x);
            if (message.y != null && $Object.hasOwnProperty.call(message, "y") && message.y !== 0)
                writer.uint32(/* id 2, wireType 0 =*/16).int32(message.y);
            if (message.type != null && $Object.hasOwnProperty.call(message, "type") && message.type !== "")
                writer.uint32(/* id 3, wireType 2 =*/26).string(message.type);
            if (message.damageAffinity != null && $Object.hasOwnProperty.call(message, "damageAffinity") && message.damageAffinity !== "")
                writer.uint32(/* id 4, wireType 2 =*/34).string(message.damageAffinity);
            if (message.displayName != null && $Object.hasOwnProperty.call(message, "displayName") && message.displayName !== "")
                writer.uint32(/* id 5, wireType 2 =*/42).string(message.displayName);
            if (message.imagePath != null && $Object.hasOwnProperty.call(message, "imagePath") && message.imagePath !== "")
                writer.uint32(/* id 6, wireType 2 =*/50).string(message.imagePath);
            if (message.maxHp != null && $Object.hasOwnProperty.call(message, "maxHp") && (typeof message.maxHp === "object" ? message.maxHp.low || message.maxHp.high : message.maxHp !== 0))
                writer.uint32(/* id 7, wireType 0 =*/56).int64(message.maxHp);
            if (message.armor != null && $Object.hasOwnProperty.call(message, "armor") && (typeof message.armor === "object" ? message.armor.low || message.armor.high : message.armor !== 0))
                writer.uint32(/* id 8, wireType 0 =*/64).int64(message.armor);
            if (message.$unknowns != null && $Object.hasOwnProperty.call(message, "$unknowns"))
                for (let i = 0; i < message.$unknowns.length; ++i)
                    writer.raw(message.$unknowns[i]);
            return writer;
        };

        /**
         * Encodes the specified BossPartStatic message, length delimited. Does not implicitly {@link realtime.BossPartStatic.verify|verify} messages.
         * @function encodeDelimited
         * @memberof realtime.BossPartStatic
         * @static
         * @param {realtime.BossPartStatic.$Properties} message BossPartStatic message or plain object to encode
         * @param {$protobuf.Writer} [writer] Writer to encode to
         * @returns {$protobuf.Writer} Writer
         */
        BossPartStatic.encodeDelimited = function(message, writer) {
            return this.encode(message, (writer || $Writer.create()).fork()).ldelim();
        };

        /**
         * Decodes a BossPartStatic message from the specified reader or buffer.
         * @function decode
         * @memberof realtime.BossPartStatic
         * @static
         * @param {$protobuf.Reader|Uint8Array} reader Reader or buffer to decode from
         * @param {number} [length] Message length if known beforehand
         * @returns {realtime.BossPartStatic & realtime.BossPartStatic.$Shape} BossPartStatic
         * @throws {Error} If the payload is not a reader or valid buffer
         * @throws {$protobuf.util.ProtocolError} If required fields are missing
         */
        BossPartStatic.decode = function (reader, length, _end, _depth, _target) {
            if (!(reader instanceof $Reader))
                reader = $Reader.create(reader);
            if (_depth === $undefined)
                _depth = 0;
            if (_depth > $Reader.recursionLimit)
                throw $Error("max depth exceeded");
            let end, message, value;
            if (length === $undefined)
                end = reader.len;
            else {
                end = reader.pos + length;
                if (end > reader.len)
                    throw $RangeError("index out of range");
                length = reader.len;
                reader.len = end;
            }
            message = _target || new $root.realtime.BossPartStatic();
            while (reader.pos < end) {
                let start = reader.pos;
                let tag = reader.tag();
                if (tag === _end) {
                    _end = $undefined;
                    break;
                }
                let wireType = tag & 7;
                switch (tag >>>= 3) {
                case 1: {
                        if (wireType !== 0)
                            break;
                        if (value = reader.int32())
                            message.x = value;
                        else
                            delete message.x;
                        continue;
                    }
                case 2: {
                        if (wireType !== 0)
                            break;
                        if (value = reader.int32())
                            message.y = value;
                        else
                            delete message.y;
                        continue;
                    }
                case 3: {
                        if (wireType !== 2)
                            break;
                        if ((value = reader.stringVerify()).length)
                            message.type = value;
                        else
                            delete message.type;
                        continue;
                    }
                case 4: {
                        if (wireType !== 2)
                            break;
                        if ((value = reader.stringVerify()).length)
                            message.damageAffinity = value;
                        else
                            delete message.damageAffinity;
                        continue;
                    }
                case 5: {
                        if (wireType !== 2)
                            break;
                        if ((value = reader.stringVerify()).length)
                            message.displayName = value;
                        else
                            delete message.displayName;
                        continue;
                    }
                case 6: {
                        if (wireType !== 2)
                            break;
                        if ((value = reader.stringVerify()).length)
                            message.imagePath = value;
                        else
                            delete message.imagePath;
                        continue;
                    }
                case 7: {
                        if (wireType !== 0)
                            break;
                        if (typeof (value = reader.int64()) === "object" ? value.low || value.high : value !== 0)
                            message.maxHp = value;
                        else
                            delete message.maxHp;
                        continue;
                    }
                case 8: {
                        if (wireType !== 0)
                            break;
                        if (typeof (value = reader.int64()) === "object" ? value.low || value.high : value !== 0)
                            message.armor = value;
                        else
                            delete message.armor;
                        continue;
                    }
                }
                reader.skipType(wireType, _depth, tag);
                if (!reader.discardUnknown) {
                    $util.makeProp(message, "$unknowns", false);
                    (message.$unknowns || (message.$unknowns = [])).push(reader.raw(start, reader.pos));
                }
            }
            if (length !== $undefined) {
                if (reader.pos !== end)
                    throw $RangeError("index out of range");
                reader.len = length;
            }
            if (_end !== $undefined)
                throw $Error("missing end group");
            return message;
        };

        /**
         * Decodes a BossPartStatic message from the specified reader or buffer, length delimited.
         * @function decodeDelimited
         * @memberof realtime.BossPartStatic
         * @static
         * @param {$protobuf.Reader|Uint8Array} reader Reader or buffer to decode from
         * @returns {realtime.BossPartStatic & realtime.BossPartStatic.$Shape} BossPartStatic
         * @throws {Error} If the payload is not a reader or valid buffer
         * @throws {$protobuf.util.ProtocolError} If required fields are missing
         */
        BossPartStatic.decodeDelimited = function(reader) {
            if (!(reader instanceof $Reader))
                reader = new $Reader(reader);
            return this.decode(reader, reader.size());
        };

        /**
         * Verifies a BossPartStatic message.
         * @function verify
         * @memberof realtime.BossPartStatic
         * @static
         * @param {Object.<string,*>} message Plain object to verify
         * @returns {string|null} `null` if valid, otherwise the reason why it is not
         */
        BossPartStatic.verify = function (message, _depth) {
            if (typeof message !== "object" || message === null)
                return "object expected";
            if (_depth === $undefined)
                _depth = 0;
            if (_depth > $util.recursionLimit)
                return "max depth exceeded";
            if (message.x != null && $Object.hasOwnProperty.call(message, "x"))
                if (!$util.isInteger(message.x))
                    return "x: integer expected";
            if (message.y != null && $Object.hasOwnProperty.call(message, "y"))
                if (!$util.isInteger(message.y))
                    return "y: integer expected";
            if (message.type != null && $Object.hasOwnProperty.call(message, "type"))
                if (!$util.isString(message.type))
                    return "type: string expected";
            if (message.damageAffinity != null && $Object.hasOwnProperty.call(message, "damageAffinity"))
                if (!$util.isString(message.damageAffinity))
                    return "damageAffinity: string expected";
            if (message.displayName != null && $Object.hasOwnProperty.call(message, "displayName"))
                if (!$util.isString(message.displayName))
                    return "displayName: string expected";
            if (message.imagePath != null && $Object.hasOwnProperty.call(message, "imagePath"))
                if (!$util.isString(message.imagePath))
                    return "imagePath: string expected";
            if (message.maxHp != null && $Object.hasOwnProperty.call(message, "maxHp"))
                if (!$util.isInteger(message.maxHp) && !(message.maxHp && $util.isInteger(message.maxHp.low) && $util.isInteger(message.maxHp.high)))
                    return "maxHp: integer|Long expected";
            if (message.armor != null && $Object.hasOwnProperty.call(message, "armor"))
                if (!$util.isInteger(message.armor) && !(message.armor && $util.isInteger(message.armor.low) && $util.isInteger(message.armor.high)))
                    return "armor: integer|Long expected";
            return null;
        };

        /**
         * Creates a BossPartStatic message from a plain object. Also converts values to their respective internal types.
         * @function fromObject
         * @memberof realtime.BossPartStatic
         * @static
         * @param {Object.<string,*>} object Plain object
         * @returns {realtime.BossPartStatic} BossPartStatic
         */
        BossPartStatic.fromObject = function (object, _depth) {
            if (object instanceof $root.realtime.BossPartStatic)
                return object;
            if (!$util.isObject(object))
                throw $TypeError(".realtime.BossPartStatic: object expected");
            if (_depth === $undefined)
                _depth = 0;
            if (_depth > $util.recursionLimit)
                throw $Error("max depth exceeded");
            let message = new $root.realtime.BossPartStatic();
            if (object.x != null)
                if ($Number(object.x) !== 0)
                    message.x = object.x | 0;
            if (object.y != null)
                if ($Number(object.y) !== 0)
                    message.y = object.y | 0;
            if (object.type != null)
                if (typeof object.type !== "string" || object.type.length)
                    message.type = $String(object.type);
            if (object.damageAffinity != null)
                if (typeof object.damageAffinity !== "string" || object.damageAffinity.length)
                    message.damageAffinity = $String(object.damageAffinity);
            if (object.displayName != null)
                if (typeof object.displayName !== "string" || object.displayName.length)
                    message.displayName = $String(object.displayName);
            if (object.imagePath != null)
                if (typeof object.imagePath !== "string" || object.imagePath.length)
                    message.imagePath = $String(object.imagePath);
            if (object.maxHp != null)
                if (typeof object.maxHp === "object" ? object.maxHp.low || object.maxHp.high : $Number(object.maxHp) !== 0)
                    if ($util.Long)
                        message.maxHp = $util.Long.fromValue(object.maxHp, false);
                    else if (typeof object.maxHp === "string")
                        message.maxHp = $parseInt(object.maxHp, 10);
                    else if (typeof object.maxHp === "number")
                        message.maxHp = object.maxHp;
                    else if (typeof object.maxHp === "object")
                        message.maxHp = new $util.LongBits(object.maxHp.low >>> 0, object.maxHp.high >>> 0).toNumber();
            if (object.armor != null)
                if (typeof object.armor === "object" ? object.armor.low || object.armor.high : $Number(object.armor) !== 0)
                    if ($util.Long)
                        message.armor = $util.Long.fromValue(object.armor, false);
                    else if (typeof object.armor === "string")
                        message.armor = $parseInt(object.armor, 10);
                    else if (typeof object.armor === "number")
                        message.armor = object.armor;
                    else if (typeof object.armor === "object")
                        message.armor = new $util.LongBits(object.armor.low >>> 0, object.armor.high >>> 0).toNumber();
            return message;
        };

        /**
         * Creates a plain object from a BossPartStatic message. Also converts values to other types if specified.
         * @function toObject
         * @memberof realtime.BossPartStatic
         * @static
         * @param {realtime.BossPartStatic} message BossPartStatic
         * @param {$protobuf.IConversionOptions} [options] Conversion options
         * @returns {Object.<string,*>} Plain object
         */
        BossPartStatic.toObject = function (message, options, _depth) {
            if (!options)
                options = {};
            if (_depth === $undefined)
                _depth = 0;
            if (_depth > $util.recursionLimit)
                throw $Error("max depth exceeded");
            let object = {};
            if (options.defaults) {
                object.x = 0;
                object.y = 0;
                object.type = "";
                object.damageAffinity = "";
                object.displayName = "";
                object.imagePath = "";
                if ($util.Long) {
                    let long = new $util.Long(0, 0, false);
                    object.maxHp = options.longs === $String ? long.toString() : options.longs === $Number ? long.toNumber() : typeof $BigInt !== "undefined" && options.longs === $BigInt ? long.toBigInt() : long;
                } else
                    object.maxHp = options.longs === $String ? "0" : typeof $BigInt !== "undefined" && options.longs === $BigInt ? $BigInt("0") : 0;
                if ($util.Long) {
                    let long = new $util.Long(0, 0, false);
                    object.armor = options.longs === $String ? long.toString() : options.longs === $Number ? long.toNumber() : typeof $BigInt !== "undefined" && options.longs === $BigInt ? long.toBigInt() : long;
                } else
                    object.armor = options.longs === $String ? "0" : typeof $BigInt !== "undefined" && options.longs === $BigInt ? $BigInt("0") : 0;
            }
            if (message.x != null && $Object.hasOwnProperty.call(message, "x"))
                object.x = message.x;
            if (message.y != null && $Object.hasOwnProperty.call(message, "y"))
                object.y = message.y;
            if (message.type != null && $Object.hasOwnProperty.call(message, "type"))
                object.type = message.type;
            if (message.damageAffinity != null && $Object.hasOwnProperty.call(message, "damageAffinity"))
                object.damageAffinity = message.damageAffinity;
            if (message.displayName != null && $Object.hasOwnProperty.call(message, "displayName"))
                object.displayName = message.displayName;
            if (message.imagePath != null && $Object.hasOwnProperty.call(message, "imagePath"))
                object.imagePath = message.imagePath;
            if (message.maxHp != null && $Object.hasOwnProperty.call(message, "maxHp"))
                if (typeof $BigInt !== "undefined" && options.longs === $BigInt)
                    object.maxHp = typeof message.maxHp === "number" ? $BigInt(message.maxHp) : $util.Long.fromBits(message.maxHp.low >>> 0, message.maxHp.high >>> 0, false).toBigInt();
                else if (typeof message.maxHp === "number")
                    object.maxHp = options.longs === $String ? $String(message.maxHp) : message.maxHp;
                else
                    object.maxHp = options.longs === $String ? $util.Long.prototype.toString.call(message.maxHp) : options.longs === $Number ? new $util.LongBits(message.maxHp.low >>> 0, message.maxHp.high >>> 0).toNumber() : message.maxHp;
            if (message.armor != null && $Object.hasOwnProperty.call(message, "armor"))
                if (typeof $BigInt !== "undefined" && options.longs === $BigInt)
                    object.armor = typeof message.armor === "number" ? $BigInt(message.armor) : $util.Long.fromBits(message.armor.low >>> 0, message.armor.high >>> 0, false).toBigInt();
                else if (typeof message.armor === "number")
                    object.armor = options.longs === $String ? $String(message.armor) : message.armor;
                else
                    object.armor = options.longs === $String ? $util.Long.prototype.toString.call(message.armor) : options.longs === $Number ? new $util.LongBits(message.armor.low >>> 0, message.armor.high >>> 0).toNumber() : message.armor;
            return object;
        };

        /**
         * Converts this BossPartStatic to JSON.
         * @function toJSON
         * @memberof realtime.BossPartStatic
         * @instance
         * @returns {Object.<string,*>} JSON object
         */
        BossPartStatic.prototype.toJSON = function() {
            return BossPartStatic.toObject(this, $protobuf.util.toJSONOptions);
        };

        /**
         * Gets the type url for BossPartStatic
         * @function getTypeUrl
         * @memberof realtime.BossPartStatic
         * @static
         * @param {string} [prefix] Custom type url prefix, defaults to `"type.googleapis.com"`
         * @returns {string} The type url
         */
        BossPartStatic.getTypeUrl = function(prefix) {
            if (prefix === $undefined)
                prefix = "type.googleapis.com";
            return prefix + "/realtime.BossPartStatic";
        };

        return BossPartStatic;
    })();

    realtime.BossStatic = (function() {

        /**
         * Properties of a BossStatic.
         * @typedef {Object} realtime.BossStatic.$Properties
         * @property {string|null} [id] BossStatic id
         * @property {string|null} [templateId] BossStatic templateId
         * @property {string|null} [roomId] BossStatic roomId
         * @property {string|null} [queueId] BossStatic queueId
         * @property {string|null} [name] BossStatic name
         * @property {number|Long|null} [maxHp] BossStatic maxHp
         * @property {number|Long|null} [goldOnKill] BossStatic goldOnKill
         * @property {number|Long|null} [stoneOnKill] BossStatic stoneOnKill
         * @property {number|Long|null} [talentPointsOnKill] BossStatic talentPointsOnKill
         * @property {Array.<realtime.BossPartStatic.$Properties>|null} [parts] BossStatic parts
         * @property {number|Long|null} [startedAt] BossStatic startedAt
         * @property {Array.<Uint8Array>} [$unknowns] Unknown fields preserved while decoding when enabled
         */

        /**
         * Properties of a BossStatic.
         * @memberof realtime
         * @interface IBossStatic
         * @augments realtime.BossStatic.$Properties
         * @deprecated Use realtime.BossStatic.$Properties instead.
         */

        /**
         * Shape of a BossStatic.
         * @typedef {realtime.BossStatic.$Properties} realtime.BossStatic.$Shape
         */

        /**
         * Constructs a new BossStatic.
         * @memberof realtime
         * @classdesc Represents a BossStatic.
         * @constructor
         * @param {realtime.BossStatic.$Properties=} [properties] Properties to set
         * @property {Array.<Uint8Array>} [$unknowns] Unknown fields preserved while decoding when enabled
         */
        const BossStatic = function (properties) {
            this.parts = [];
            if (properties)
                for (let keys = $Object.keys(properties), i = 0; i < keys.length; ++i)
                    if (properties[keys[i]] != null && keys[i] !== "__proto__")
                        this[keys[i]] = properties[keys[i]];
        };

        /**
         * BossStatic id.
         * @member {string} id
         * @memberof realtime.BossStatic
         * @instance
         */
        BossStatic.prototype.id = "";

        /**
         * BossStatic templateId.
         * @member {string} templateId
         * @memberof realtime.BossStatic
         * @instance
         */
        BossStatic.prototype.templateId = "";

        /**
         * BossStatic roomId.
         * @member {string} roomId
         * @memberof realtime.BossStatic
         * @instance
         */
        BossStatic.prototype.roomId = "";

        /**
         * BossStatic queueId.
         * @member {string} queueId
         * @memberof realtime.BossStatic
         * @instance
         */
        BossStatic.prototype.queueId = "";

        /**
         * BossStatic name.
         * @member {string} name
         * @memberof realtime.BossStatic
         * @instance
         */
        BossStatic.prototype.name = "";

        /**
         * BossStatic maxHp.
         * @member {number|Long} maxHp
         * @memberof realtime.BossStatic
         * @instance
         */
        BossStatic.prototype.maxHp = $util.Long ? $util.Long.fromBits(0,0,false) : 0;

        /**
         * BossStatic goldOnKill.
         * @member {number|Long} goldOnKill
         * @memberof realtime.BossStatic
         * @instance
         */
        BossStatic.prototype.goldOnKill = $util.Long ? $util.Long.fromBits(0,0,false) : 0;

        /**
         * BossStatic stoneOnKill.
         * @member {number|Long} stoneOnKill
         * @memberof realtime.BossStatic
         * @instance
         */
        BossStatic.prototype.stoneOnKill = $util.Long ? $util.Long.fromBits(0,0,false) : 0;

        /**
         * BossStatic talentPointsOnKill.
         * @member {number|Long} talentPointsOnKill
         * @memberof realtime.BossStatic
         * @instance
         */
        BossStatic.prototype.talentPointsOnKill = $util.Long ? $util.Long.fromBits(0,0,false) : 0;

        /**
         * BossStatic parts.
         * @member {Array.<realtime.BossPartStatic.$Properties>} parts
         * @memberof realtime.BossStatic
         * @instance
         */
        BossStatic.prototype.parts = $util.emptyArray;

        /**
         * BossStatic startedAt.
         * @member {number|Long} startedAt
         * @memberof realtime.BossStatic
         * @instance
         */
        BossStatic.prototype.startedAt = $util.Long ? $util.Long.fromBits(0,0,false) : 0;

        /**
         * Creates a new BossStatic instance using the specified properties.
         * @function create
         * @memberof realtime.BossStatic
         * @static
         * @param {realtime.BossStatic.$Properties=} [properties] Properties to set
         * @returns {realtime.BossStatic} BossStatic instance
         * @type {{
         *   (properties: realtime.BossStatic.$Shape): realtime.BossStatic & realtime.BossStatic.$Shape;
         *   (properties?: realtime.BossStatic.$Properties): realtime.BossStatic;
         * }}
         */
        BossStatic.create = function(properties) {
            return new BossStatic(properties);
        };

        /**
         * Encodes the specified BossStatic message. Does not implicitly {@link realtime.BossStatic.verify|verify} messages.
         * @function encode
         * @memberof realtime.BossStatic
         * @static
         * @param {realtime.BossStatic.$Properties} message BossStatic message or plain object to encode
         * @param {$protobuf.Writer} [writer] Writer to encode to
         * @returns {$protobuf.Writer} Writer
         */
        BossStatic.encode = function (message, writer, _depth) {
            if (!writer)
                writer = $Writer.create();
            if (_depth === $undefined)
                _depth = 0;
            if (_depth > $util.recursionLimit)
                throw $Error("max depth exceeded");
            if (message.id != null && $Object.hasOwnProperty.call(message, "id") && message.id !== "")
                writer.uint32(/* id 1, wireType 2 =*/10).string(message.id);
            if (message.templateId != null && $Object.hasOwnProperty.call(message, "templateId") && message.templateId !== "")
                writer.uint32(/* id 2, wireType 2 =*/18).string(message.templateId);
            if (message.roomId != null && $Object.hasOwnProperty.call(message, "roomId") && message.roomId !== "")
                writer.uint32(/* id 3, wireType 2 =*/26).string(message.roomId);
            if (message.queueId != null && $Object.hasOwnProperty.call(message, "queueId") && message.queueId !== "")
                writer.uint32(/* id 4, wireType 2 =*/34).string(message.queueId);
            if (message.name != null && $Object.hasOwnProperty.call(message, "name") && message.name !== "")
                writer.uint32(/* id 5, wireType 2 =*/42).string(message.name);
            if (message.maxHp != null && $Object.hasOwnProperty.call(message, "maxHp") && (typeof message.maxHp === "object" ? message.maxHp.low || message.maxHp.high : message.maxHp !== 0))
                writer.uint32(/* id 6, wireType 0 =*/48).int64(message.maxHp);
            if (message.goldOnKill != null && $Object.hasOwnProperty.call(message, "goldOnKill") && (typeof message.goldOnKill === "object" ? message.goldOnKill.low || message.goldOnKill.high : message.goldOnKill !== 0))
                writer.uint32(/* id 7, wireType 0 =*/56).int64(message.goldOnKill);
            if (message.stoneOnKill != null && $Object.hasOwnProperty.call(message, "stoneOnKill") && (typeof message.stoneOnKill === "object" ? message.stoneOnKill.low || message.stoneOnKill.high : message.stoneOnKill !== 0))
                writer.uint32(/* id 8, wireType 0 =*/64).int64(message.stoneOnKill);
            if (message.talentPointsOnKill != null && $Object.hasOwnProperty.call(message, "talentPointsOnKill") && (typeof message.talentPointsOnKill === "object" ? message.talentPointsOnKill.low || message.talentPointsOnKill.high : message.talentPointsOnKill !== 0))
                writer.uint32(/* id 9, wireType 0 =*/72).int64(message.talentPointsOnKill);
            if (message.parts != null && message.parts.length)
                for (let i = 0; i < message.parts.length; ++i)
                    $root.realtime.BossPartStatic.encode(message.parts[i], writer.uint32(/* id 10, wireType 2 =*/82).fork(), _depth + 1).ldelim();
            if (message.startedAt != null && $Object.hasOwnProperty.call(message, "startedAt") && (typeof message.startedAt === "object" ? message.startedAt.low || message.startedAt.high : message.startedAt !== 0))
                writer.uint32(/* id 11, wireType 0 =*/88).int64(message.startedAt);
            if (message.$unknowns != null && $Object.hasOwnProperty.call(message, "$unknowns"))
                for (let i = 0; i < message.$unknowns.length; ++i)
                    writer.raw(message.$unknowns[i]);
            return writer;
        };

        /**
         * Encodes the specified BossStatic message, length delimited. Does not implicitly {@link realtime.BossStatic.verify|verify} messages.
         * @function encodeDelimited
         * @memberof realtime.BossStatic
         * @static
         * @param {realtime.BossStatic.$Properties} message BossStatic message or plain object to encode
         * @param {$protobuf.Writer} [writer] Writer to encode to
         * @returns {$protobuf.Writer} Writer
         */
        BossStatic.encodeDelimited = function(message, writer) {
            return this.encode(message, (writer || $Writer.create()).fork()).ldelim();
        };

        /**
         * Decodes a BossStatic message from the specified reader or buffer.
         * @function decode
         * @memberof realtime.BossStatic
         * @static
         * @param {$protobuf.Reader|Uint8Array} reader Reader or buffer to decode from
         * @param {number} [length] Message length if known beforehand
         * @returns {realtime.BossStatic & realtime.BossStatic.$Shape} BossStatic
         * @throws {Error} If the payload is not a reader or valid buffer
         * @throws {$protobuf.util.ProtocolError} If required fields are missing
         */
        BossStatic.decode = function (reader, length, _end, _depth, _target) {
            if (!(reader instanceof $Reader))
                reader = $Reader.create(reader);
            if (_depth === $undefined)
                _depth = 0;
            if (_depth > $Reader.recursionLimit)
                throw $Error("max depth exceeded");
            let end, message, value;
            if (length === $undefined)
                end = reader.len;
            else {
                end = reader.pos + length;
                if (end > reader.len)
                    throw $RangeError("index out of range");
                length = reader.len;
                reader.len = end;
            }
            message = _target || new $root.realtime.BossStatic();
            while (reader.pos < end) {
                let start = reader.pos;
                let tag = reader.tag();
                if (tag === _end) {
                    _end = $undefined;
                    break;
                }
                let wireType = tag & 7;
                switch (tag >>>= 3) {
                case 1: {
                        if (wireType !== 2)
                            break;
                        if ((value = reader.stringVerify()).length)
                            message.id = value;
                        else
                            delete message.id;
                        continue;
                    }
                case 2: {
                        if (wireType !== 2)
                            break;
                        if ((value = reader.stringVerify()).length)
                            message.templateId = value;
                        else
                            delete message.templateId;
                        continue;
                    }
                case 3: {
                        if (wireType !== 2)
                            break;
                        if ((value = reader.stringVerify()).length)
                            message.roomId = value;
                        else
                            delete message.roomId;
                        continue;
                    }
                case 4: {
                        if (wireType !== 2)
                            break;
                        if ((value = reader.stringVerify()).length)
                            message.queueId = value;
                        else
                            delete message.queueId;
                        continue;
                    }
                case 5: {
                        if (wireType !== 2)
                            break;
                        if ((value = reader.stringVerify()).length)
                            message.name = value;
                        else
                            delete message.name;
                        continue;
                    }
                case 6: {
                        if (wireType !== 0)
                            break;
                        if (typeof (value = reader.int64()) === "object" ? value.low || value.high : value !== 0)
                            message.maxHp = value;
                        else
                            delete message.maxHp;
                        continue;
                    }
                case 7: {
                        if (wireType !== 0)
                            break;
                        if (typeof (value = reader.int64()) === "object" ? value.low || value.high : value !== 0)
                            message.goldOnKill = value;
                        else
                            delete message.goldOnKill;
                        continue;
                    }
                case 8: {
                        if (wireType !== 0)
                            break;
                        if (typeof (value = reader.int64()) === "object" ? value.low || value.high : value !== 0)
                            message.stoneOnKill = value;
                        else
                            delete message.stoneOnKill;
                        continue;
                    }
                case 9: {
                        if (wireType !== 0)
                            break;
                        if (typeof (value = reader.int64()) === "object" ? value.low || value.high : value !== 0)
                            message.talentPointsOnKill = value;
                        else
                            delete message.talentPointsOnKill;
                        continue;
                    }
                case 10: {
                        if (wireType !== 2)
                            break;
                        if (!(message.parts && message.parts.length))
                            message.parts = [];
                        message.parts.push($root.realtime.BossPartStatic.decode(reader, reader.size(), $undefined, _depth + 1));
                        continue;
                    }
                case 11: {
                        if (wireType !== 0)
                            break;
                        if (typeof (value = reader.int64()) === "object" ? value.low || value.high : value !== 0)
                            message.startedAt = value;
                        else
                            delete message.startedAt;
                        continue;
                    }
                }
                reader.skipType(wireType, _depth, tag);
                if (!reader.discardUnknown) {
                    $util.makeProp(message, "$unknowns", false);
                    (message.$unknowns || (message.$unknowns = [])).push(reader.raw(start, reader.pos));
                }
            }
            if (length !== $undefined) {
                if (reader.pos !== end)
                    throw $RangeError("index out of range");
                reader.len = length;
            }
            if (_end !== $undefined)
                throw $Error("missing end group");
            return message;
        };

        /**
         * Decodes a BossStatic message from the specified reader or buffer, length delimited.
         * @function decodeDelimited
         * @memberof realtime.BossStatic
         * @static
         * @param {$protobuf.Reader|Uint8Array} reader Reader or buffer to decode from
         * @returns {realtime.BossStatic & realtime.BossStatic.$Shape} BossStatic
         * @throws {Error} If the payload is not a reader or valid buffer
         * @throws {$protobuf.util.ProtocolError} If required fields are missing
         */
        BossStatic.decodeDelimited = function(reader) {
            if (!(reader instanceof $Reader))
                reader = new $Reader(reader);
            return this.decode(reader, reader.size());
        };

        /**
         * Verifies a BossStatic message.
         * @function verify
         * @memberof realtime.BossStatic
         * @static
         * @param {Object.<string,*>} message Plain object to verify
         * @returns {string|null} `null` if valid, otherwise the reason why it is not
         */
        BossStatic.verify = function (message, _depth) {
            if (typeof message !== "object" || message === null)
                return "object expected";
            if (_depth === $undefined)
                _depth = 0;
            if (_depth > $util.recursionLimit)
                return "max depth exceeded";
            if (message.id != null && $Object.hasOwnProperty.call(message, "id"))
                if (!$util.isString(message.id))
                    return "id: string expected";
            if (message.templateId != null && $Object.hasOwnProperty.call(message, "templateId"))
                if (!$util.isString(message.templateId))
                    return "templateId: string expected";
            if (message.roomId != null && $Object.hasOwnProperty.call(message, "roomId"))
                if (!$util.isString(message.roomId))
                    return "roomId: string expected";
            if (message.queueId != null && $Object.hasOwnProperty.call(message, "queueId"))
                if (!$util.isString(message.queueId))
                    return "queueId: string expected";
            if (message.name != null && $Object.hasOwnProperty.call(message, "name"))
                if (!$util.isString(message.name))
                    return "name: string expected";
            if (message.maxHp != null && $Object.hasOwnProperty.call(message, "maxHp"))
                if (!$util.isInteger(message.maxHp) && !(message.maxHp && $util.isInteger(message.maxHp.low) && $util.isInteger(message.maxHp.high)))
                    return "maxHp: integer|Long expected";
            if (message.goldOnKill != null && $Object.hasOwnProperty.call(message, "goldOnKill"))
                if (!$util.isInteger(message.goldOnKill) && !(message.goldOnKill && $util.isInteger(message.goldOnKill.low) && $util.isInteger(message.goldOnKill.high)))
                    return "goldOnKill: integer|Long expected";
            if (message.stoneOnKill != null && $Object.hasOwnProperty.call(message, "stoneOnKill"))
                if (!$util.isInteger(message.stoneOnKill) && !(message.stoneOnKill && $util.isInteger(message.stoneOnKill.low) && $util.isInteger(message.stoneOnKill.high)))
                    return "stoneOnKill: integer|Long expected";
            if (message.talentPointsOnKill != null && $Object.hasOwnProperty.call(message, "talentPointsOnKill"))
                if (!$util.isInteger(message.talentPointsOnKill) && !(message.talentPointsOnKill && $util.isInteger(message.talentPointsOnKill.low) && $util.isInteger(message.talentPointsOnKill.high)))
                    return "talentPointsOnKill: integer|Long expected";
            if (message.parts != null && $Object.hasOwnProperty.call(message, "parts")) {
                if (!$Array.isArray(message.parts))
                    return "parts: array expected";
                for (let i = 0; i < message.parts.length; ++i) {
                    let error = $root.realtime.BossPartStatic.verify(message.parts[i], _depth + 1);
                    if (error)
                        return "parts." + error;
                }
            }
            if (message.startedAt != null && $Object.hasOwnProperty.call(message, "startedAt"))
                if (!$util.isInteger(message.startedAt) && !(message.startedAt && $util.isInteger(message.startedAt.low) && $util.isInteger(message.startedAt.high)))
                    return "startedAt: integer|Long expected";
            return null;
        };

        /**
         * Creates a BossStatic message from a plain object. Also converts values to their respective internal types.
         * @function fromObject
         * @memberof realtime.BossStatic
         * @static
         * @param {Object.<string,*>} object Plain object
         * @returns {realtime.BossStatic} BossStatic
         */
        BossStatic.fromObject = function (object, _depth) {
            if (object instanceof $root.realtime.BossStatic)
                return object;
            if (!$util.isObject(object))
                throw $TypeError(".realtime.BossStatic: object expected");
            if (_depth === $undefined)
                _depth = 0;
            if (_depth > $util.recursionLimit)
                throw $Error("max depth exceeded");
            let message = new $root.realtime.BossStatic();
            if (object.id != null)
                if (typeof object.id !== "string" || object.id.length)
                    message.id = $String(object.id);
            if (object.templateId != null)
                if (typeof object.templateId !== "string" || object.templateId.length)
                    message.templateId = $String(object.templateId);
            if (object.roomId != null)
                if (typeof object.roomId !== "string" || object.roomId.length)
                    message.roomId = $String(object.roomId);
            if (object.queueId != null)
                if (typeof object.queueId !== "string" || object.queueId.length)
                    message.queueId = $String(object.queueId);
            if (object.name != null)
                if (typeof object.name !== "string" || object.name.length)
                    message.name = $String(object.name);
            if (object.maxHp != null)
                if (typeof object.maxHp === "object" ? object.maxHp.low || object.maxHp.high : $Number(object.maxHp) !== 0)
                    if ($util.Long)
                        message.maxHp = $util.Long.fromValue(object.maxHp, false);
                    else if (typeof object.maxHp === "string")
                        message.maxHp = $parseInt(object.maxHp, 10);
                    else if (typeof object.maxHp === "number")
                        message.maxHp = object.maxHp;
                    else if (typeof object.maxHp === "object")
                        message.maxHp = new $util.LongBits(object.maxHp.low >>> 0, object.maxHp.high >>> 0).toNumber();
            if (object.goldOnKill != null)
                if (typeof object.goldOnKill === "object" ? object.goldOnKill.low || object.goldOnKill.high : $Number(object.goldOnKill) !== 0)
                    if ($util.Long)
                        message.goldOnKill = $util.Long.fromValue(object.goldOnKill, false);
                    else if (typeof object.goldOnKill === "string")
                        message.goldOnKill = $parseInt(object.goldOnKill, 10);
                    else if (typeof object.goldOnKill === "number")
                        message.goldOnKill = object.goldOnKill;
                    else if (typeof object.goldOnKill === "object")
                        message.goldOnKill = new $util.LongBits(object.goldOnKill.low >>> 0, object.goldOnKill.high >>> 0).toNumber();
            if (object.stoneOnKill != null)
                if (typeof object.stoneOnKill === "object" ? object.stoneOnKill.low || object.stoneOnKill.high : $Number(object.stoneOnKill) !== 0)
                    if ($util.Long)
                        message.stoneOnKill = $util.Long.fromValue(object.stoneOnKill, false);
                    else if (typeof object.stoneOnKill === "string")
                        message.stoneOnKill = $parseInt(object.stoneOnKill, 10);
                    else if (typeof object.stoneOnKill === "number")
                        message.stoneOnKill = object.stoneOnKill;
                    else if (typeof object.stoneOnKill === "object")
                        message.stoneOnKill = new $util.LongBits(object.stoneOnKill.low >>> 0, object.stoneOnKill.high >>> 0).toNumber();
            if (object.talentPointsOnKill != null)
                if (typeof object.talentPointsOnKill === "object" ? object.talentPointsOnKill.low || object.talentPointsOnKill.high : $Number(object.talentPointsOnKill) !== 0)
                    if ($util.Long)
                        message.talentPointsOnKill = $util.Long.fromValue(object.talentPointsOnKill, false);
                    else if (typeof object.talentPointsOnKill === "string")
                        message.talentPointsOnKill = $parseInt(object.talentPointsOnKill, 10);
                    else if (typeof object.talentPointsOnKill === "number")
                        message.talentPointsOnKill = object.talentPointsOnKill;
                    else if (typeof object.talentPointsOnKill === "object")
                        message.talentPointsOnKill = new $util.LongBits(object.talentPointsOnKill.low >>> 0, object.talentPointsOnKill.high >>> 0).toNumber();
            if (object.parts) {
                if (!$Array.isArray(object.parts))
                    throw $TypeError(".realtime.BossStatic.parts: array expected");
                message.parts = $Array(object.parts.length);
                for (let i = 0; i < object.parts.length; ++i) {
                    if (!$util.isObject(object.parts[i]))
                        throw $TypeError(".realtime.BossStatic.parts: object expected");
                    message.parts[i] = $root.realtime.BossPartStatic.fromObject(object.parts[i], _depth + 1);
                }
            }
            if (object.startedAt != null)
                if (typeof object.startedAt === "object" ? object.startedAt.low || object.startedAt.high : $Number(object.startedAt) !== 0)
                    if ($util.Long)
                        message.startedAt = $util.Long.fromValue(object.startedAt, false);
                    else if (typeof object.startedAt === "string")
                        message.startedAt = $parseInt(object.startedAt, 10);
                    else if (typeof object.startedAt === "number")
                        message.startedAt = object.startedAt;
                    else if (typeof object.startedAt === "object")
                        message.startedAt = new $util.LongBits(object.startedAt.low >>> 0, object.startedAt.high >>> 0).toNumber();
            return message;
        };

        /**
         * Creates a plain object from a BossStatic message. Also converts values to other types if specified.
         * @function toObject
         * @memberof realtime.BossStatic
         * @static
         * @param {realtime.BossStatic} message BossStatic
         * @param {$protobuf.IConversionOptions} [options] Conversion options
         * @returns {Object.<string,*>} Plain object
         */
        BossStatic.toObject = function (message, options, _depth) {
            if (!options)
                options = {};
            if (_depth === $undefined)
                _depth = 0;
            if (_depth > $util.recursionLimit)
                throw $Error("max depth exceeded");
            let object = {};
            if (options.arrays || options.defaults)
                object.parts = [];
            if (options.defaults) {
                object.id = "";
                object.templateId = "";
                object.roomId = "";
                object.queueId = "";
                object.name = "";
                if ($util.Long) {
                    let long = new $util.Long(0, 0, false);
                    object.maxHp = options.longs === $String ? long.toString() : options.longs === $Number ? long.toNumber() : typeof $BigInt !== "undefined" && options.longs === $BigInt ? long.toBigInt() : long;
                } else
                    object.maxHp = options.longs === $String ? "0" : typeof $BigInt !== "undefined" && options.longs === $BigInt ? $BigInt("0") : 0;
                if ($util.Long) {
                    let long = new $util.Long(0, 0, false);
                    object.goldOnKill = options.longs === $String ? long.toString() : options.longs === $Number ? long.toNumber() : typeof $BigInt !== "undefined" && options.longs === $BigInt ? long.toBigInt() : long;
                } else
                    object.goldOnKill = options.longs === $String ? "0" : typeof $BigInt !== "undefined" && options.longs === $BigInt ? $BigInt("0") : 0;
                if ($util.Long) {
                    let long = new $util.Long(0, 0, false);
                    object.stoneOnKill = options.longs === $String ? long.toString() : options.longs === $Number ? long.toNumber() : typeof $BigInt !== "undefined" && options.longs === $BigInt ? long.toBigInt() : long;
                } else
                    object.stoneOnKill = options.longs === $String ? "0" : typeof $BigInt !== "undefined" && options.longs === $BigInt ? $BigInt("0") : 0;
                if ($util.Long) {
                    let long = new $util.Long(0, 0, false);
                    object.talentPointsOnKill = options.longs === $String ? long.toString() : options.longs === $Number ? long.toNumber() : typeof $BigInt !== "undefined" && options.longs === $BigInt ? long.toBigInt() : long;
                } else
                    object.talentPointsOnKill = options.longs === $String ? "0" : typeof $BigInt !== "undefined" && options.longs === $BigInt ? $BigInt("0") : 0;
                if ($util.Long) {
                    let long = new $util.Long(0, 0, false);
                    object.startedAt = options.longs === $String ? long.toString() : options.longs === $Number ? long.toNumber() : typeof $BigInt !== "undefined" && options.longs === $BigInt ? long.toBigInt() : long;
                } else
                    object.startedAt = options.longs === $String ? "0" : typeof $BigInt !== "undefined" && options.longs === $BigInt ? $BigInt("0") : 0;
            }
            if (message.id != null && $Object.hasOwnProperty.call(message, "id"))
                object.id = message.id;
            if (message.templateId != null && $Object.hasOwnProperty.call(message, "templateId"))
                object.templateId = message.templateId;
            if (message.roomId != null && $Object.hasOwnProperty.call(message, "roomId"))
                object.roomId = message.roomId;
            if (message.queueId != null && $Object.hasOwnProperty.call(message, "queueId"))
                object.queueId = message.queueId;
            if (message.name != null && $Object.hasOwnProperty.call(message, "name"))
                object.name = message.name;
            if (message.maxHp != null && $Object.hasOwnProperty.call(message, "maxHp"))
                if (typeof $BigInt !== "undefined" && options.longs === $BigInt)
                    object.maxHp = typeof message.maxHp === "number" ? $BigInt(message.maxHp) : $util.Long.fromBits(message.maxHp.low >>> 0, message.maxHp.high >>> 0, false).toBigInt();
                else if (typeof message.maxHp === "number")
                    object.maxHp = options.longs === $String ? $String(message.maxHp) : message.maxHp;
                else
                    object.maxHp = options.longs === $String ? $util.Long.prototype.toString.call(message.maxHp) : options.longs === $Number ? new $util.LongBits(message.maxHp.low >>> 0, message.maxHp.high >>> 0).toNumber() : message.maxHp;
            if (message.goldOnKill != null && $Object.hasOwnProperty.call(message, "goldOnKill"))
                if (typeof $BigInt !== "undefined" && options.longs === $BigInt)
                    object.goldOnKill = typeof message.goldOnKill === "number" ? $BigInt(message.goldOnKill) : $util.Long.fromBits(message.goldOnKill.low >>> 0, message.goldOnKill.high >>> 0, false).toBigInt();
                else if (typeof message.goldOnKill === "number")
                    object.goldOnKill = options.longs === $String ? $String(message.goldOnKill) : message.goldOnKill;
                else
                    object.goldOnKill = options.longs === $String ? $util.Long.prototype.toString.call(message.goldOnKill) : options.longs === $Number ? new $util.LongBits(message.goldOnKill.low >>> 0, message.goldOnKill.high >>> 0).toNumber() : message.goldOnKill;
            if (message.stoneOnKill != null && $Object.hasOwnProperty.call(message, "stoneOnKill"))
                if (typeof $BigInt !== "undefined" && options.longs === $BigInt)
                    object.stoneOnKill = typeof message.stoneOnKill === "number" ? $BigInt(message.stoneOnKill) : $util.Long.fromBits(message.stoneOnKill.low >>> 0, message.stoneOnKill.high >>> 0, false).toBigInt();
                else if (typeof message.stoneOnKill === "number")
                    object.stoneOnKill = options.longs === $String ? $String(message.stoneOnKill) : message.stoneOnKill;
                else
                    object.stoneOnKill = options.longs === $String ? $util.Long.prototype.toString.call(message.stoneOnKill) : options.longs === $Number ? new $util.LongBits(message.stoneOnKill.low >>> 0, message.stoneOnKill.high >>> 0).toNumber() : message.stoneOnKill;
            if (message.talentPointsOnKill != null && $Object.hasOwnProperty.call(message, "talentPointsOnKill"))
                if (typeof $BigInt !== "undefined" && options.longs === $BigInt)
                    object.talentPointsOnKill = typeof message.talentPointsOnKill === "number" ? $BigInt(message.talentPointsOnKill) : $util.Long.fromBits(message.talentPointsOnKill.low >>> 0, message.talentPointsOnKill.high >>> 0, false).toBigInt();
                else if (typeof message.talentPointsOnKill === "number")
                    object.talentPointsOnKill = options.longs === $String ? $String(message.talentPointsOnKill) : message.talentPointsOnKill;
                else
                    object.talentPointsOnKill = options.longs === $String ? $util.Long.prototype.toString.call(message.talentPointsOnKill) : options.longs === $Number ? new $util.LongBits(message.talentPointsOnKill.low >>> 0, message.talentPointsOnKill.high >>> 0).toNumber() : message.talentPointsOnKill;
            if (message.parts && message.parts.length) {
                object.parts = $Array(message.parts.length);
                for (let j = 0; j < message.parts.length; ++j)
                    object.parts[j] = $root.realtime.BossPartStatic.toObject(message.parts[j], options, _depth + 1);
            }
            if (message.startedAt != null && $Object.hasOwnProperty.call(message, "startedAt"))
                if (typeof $BigInt !== "undefined" && options.longs === $BigInt)
                    object.startedAt = typeof message.startedAt === "number" ? $BigInt(message.startedAt) : $util.Long.fromBits(message.startedAt.low >>> 0, message.startedAt.high >>> 0, false).toBigInt();
                else if (typeof message.startedAt === "number")
                    object.startedAt = options.longs === $String ? $String(message.startedAt) : message.startedAt;
                else
                    object.startedAt = options.longs === $String ? $util.Long.prototype.toString.call(message.startedAt) : options.longs === $Number ? new $util.LongBits(message.startedAt.low >>> 0, message.startedAt.high >>> 0).toNumber() : message.startedAt;
            return object;
        };

        /**
         * Converts this BossStatic to JSON.
         * @function toJSON
         * @memberof realtime.BossStatic
         * @instance
         * @returns {Object.<string,*>} JSON object
         */
        BossStatic.prototype.toJSON = function() {
            return BossStatic.toObject(this, $protobuf.util.toJSONOptions);
        };

        /**
         * Gets the type url for BossStatic
         * @function getTypeUrl
         * @memberof realtime.BossStatic
         * @static
         * @param {string} [prefix] Custom type url prefix, defaults to `"type.googleapis.com"`
         * @returns {string} The type url
         */
        BossStatic.getTypeUrl = function(prefix) {
            if (prefix === $undefined)
                prefix = "type.googleapis.com";
            return prefix + "/realtime.BossStatic";
        };

        return BossStatic;
    })();

    realtime.BossPartRuntime = (function() {

        /**
         * Properties of a BossPartRuntime.
         * @typedef {Object} realtime.BossPartRuntime.$Properties
         * @property {number|null} [x] BossPartRuntime x
         * @property {number|null} [y] BossPartRuntime y
         * @property {number|Long|null} [currentHp] BossPartRuntime currentHp
         * @property {boolean|null} [alive] BossPartRuntime alive
         * @property {Array.<Uint8Array>} [$unknowns] Unknown fields preserved while decoding when enabled
         */

        /**
         * Properties of a BossPartRuntime.
         * @memberof realtime
         * @interface IBossPartRuntime
         * @augments realtime.BossPartRuntime.$Properties
         * @deprecated Use realtime.BossPartRuntime.$Properties instead.
         */

        /**
         * Shape of a BossPartRuntime.
         * @typedef {realtime.BossPartRuntime.$Properties} realtime.BossPartRuntime.$Shape
         */

        /**
         * Constructs a new BossPartRuntime.
         * @memberof realtime
         * @classdesc Represents a BossPartRuntime.
         * @constructor
         * @param {realtime.BossPartRuntime.$Properties=} [properties] Properties to set
         * @property {Array.<Uint8Array>} [$unknowns] Unknown fields preserved while decoding when enabled
         */
        const BossPartRuntime = function (properties) {
            if (properties)
                for (let keys = $Object.keys(properties), i = 0; i < keys.length; ++i)
                    if (properties[keys[i]] != null && keys[i] !== "__proto__")
                        this[keys[i]] = properties[keys[i]];
        };

        /**
         * BossPartRuntime x.
         * @member {number} x
         * @memberof realtime.BossPartRuntime
         * @instance
         */
        BossPartRuntime.prototype.x = 0;

        /**
         * BossPartRuntime y.
         * @member {number} y
         * @memberof realtime.BossPartRuntime
         * @instance
         */
        BossPartRuntime.prototype.y = 0;

        /**
         * BossPartRuntime currentHp.
         * @member {number|Long} currentHp
         * @memberof realtime.BossPartRuntime
         * @instance
         */
        BossPartRuntime.prototype.currentHp = $util.Long ? $util.Long.fromBits(0,0,false) : 0;

        /**
         * BossPartRuntime alive.
         * @member {boolean} alive
         * @memberof realtime.BossPartRuntime
         * @instance
         */
        BossPartRuntime.prototype.alive = false;

        /**
         * Creates a new BossPartRuntime instance using the specified properties.
         * @function create
         * @memberof realtime.BossPartRuntime
         * @static
         * @param {realtime.BossPartRuntime.$Properties=} [properties] Properties to set
         * @returns {realtime.BossPartRuntime} BossPartRuntime instance
         * @type {{
         *   (properties: realtime.BossPartRuntime.$Shape): realtime.BossPartRuntime & realtime.BossPartRuntime.$Shape;
         *   (properties?: realtime.BossPartRuntime.$Properties): realtime.BossPartRuntime;
         * }}
         */
        BossPartRuntime.create = function(properties) {
            return new BossPartRuntime(properties);
        };

        /**
         * Encodes the specified BossPartRuntime message. Does not implicitly {@link realtime.BossPartRuntime.verify|verify} messages.
         * @function encode
         * @memberof realtime.BossPartRuntime
         * @static
         * @param {realtime.BossPartRuntime.$Properties} message BossPartRuntime message or plain object to encode
         * @param {$protobuf.Writer} [writer] Writer to encode to
         * @returns {$protobuf.Writer} Writer
         */
        BossPartRuntime.encode = function (message, writer, _depth) {
            if (!writer)
                writer = $Writer.create();
            if (_depth === $undefined)
                _depth = 0;
            if (_depth > $util.recursionLimit)
                throw $Error("max depth exceeded");
            if (message.x != null && $Object.hasOwnProperty.call(message, "x") && message.x !== 0)
                writer.uint32(/* id 1, wireType 0 =*/8).int32(message.x);
            if (message.y != null && $Object.hasOwnProperty.call(message, "y") && message.y !== 0)
                writer.uint32(/* id 2, wireType 0 =*/16).int32(message.y);
            if (message.currentHp != null && $Object.hasOwnProperty.call(message, "currentHp") && (typeof message.currentHp === "object" ? message.currentHp.low || message.currentHp.high : message.currentHp !== 0))
                writer.uint32(/* id 3, wireType 0 =*/24).int64(message.currentHp);
            if (message.alive != null && $Object.hasOwnProperty.call(message, "alive") && message.alive !== false)
                writer.uint32(/* id 4, wireType 0 =*/32).bool(message.alive);
            if (message.$unknowns != null && $Object.hasOwnProperty.call(message, "$unknowns"))
                for (let i = 0; i < message.$unknowns.length; ++i)
                    writer.raw(message.$unknowns[i]);
            return writer;
        };

        /**
         * Encodes the specified BossPartRuntime message, length delimited. Does not implicitly {@link realtime.BossPartRuntime.verify|verify} messages.
         * @function encodeDelimited
         * @memberof realtime.BossPartRuntime
         * @static
         * @param {realtime.BossPartRuntime.$Properties} message BossPartRuntime message or plain object to encode
         * @param {$protobuf.Writer} [writer] Writer to encode to
         * @returns {$protobuf.Writer} Writer
         */
        BossPartRuntime.encodeDelimited = function(message, writer) {
            return this.encode(message, (writer || $Writer.create()).fork()).ldelim();
        };

        /**
         * Decodes a BossPartRuntime message from the specified reader or buffer.
         * @function decode
         * @memberof realtime.BossPartRuntime
         * @static
         * @param {$protobuf.Reader|Uint8Array} reader Reader or buffer to decode from
         * @param {number} [length] Message length if known beforehand
         * @returns {realtime.BossPartRuntime & realtime.BossPartRuntime.$Shape} BossPartRuntime
         * @throws {Error} If the payload is not a reader or valid buffer
         * @throws {$protobuf.util.ProtocolError} If required fields are missing
         */
        BossPartRuntime.decode = function (reader, length, _end, _depth, _target) {
            if (!(reader instanceof $Reader))
                reader = $Reader.create(reader);
            if (_depth === $undefined)
                _depth = 0;
            if (_depth > $Reader.recursionLimit)
                throw $Error("max depth exceeded");
            let end, message, value;
            if (length === $undefined)
                end = reader.len;
            else {
                end = reader.pos + length;
                if (end > reader.len)
                    throw $RangeError("index out of range");
                length = reader.len;
                reader.len = end;
            }
            message = _target || new $root.realtime.BossPartRuntime();
            while (reader.pos < end) {
                let start = reader.pos;
                let tag = reader.tag();
                if (tag === _end) {
                    _end = $undefined;
                    break;
                }
                let wireType = tag & 7;
                switch (tag >>>= 3) {
                case 1: {
                        if (wireType !== 0)
                            break;
                        if (value = reader.int32())
                            message.x = value;
                        else
                            delete message.x;
                        continue;
                    }
                case 2: {
                        if (wireType !== 0)
                            break;
                        if (value = reader.int32())
                            message.y = value;
                        else
                            delete message.y;
                        continue;
                    }
                case 3: {
                        if (wireType !== 0)
                            break;
                        if (typeof (value = reader.int64()) === "object" ? value.low || value.high : value !== 0)
                            message.currentHp = value;
                        else
                            delete message.currentHp;
                        continue;
                    }
                case 4: {
                        if (wireType !== 0)
                            break;
                        if (value = reader.bool())
                            message.alive = value;
                        else
                            delete message.alive;
                        continue;
                    }
                }
                reader.skipType(wireType, _depth, tag);
                if (!reader.discardUnknown) {
                    $util.makeProp(message, "$unknowns", false);
                    (message.$unknowns || (message.$unknowns = [])).push(reader.raw(start, reader.pos));
                }
            }
            if (length !== $undefined) {
                if (reader.pos !== end)
                    throw $RangeError("index out of range");
                reader.len = length;
            }
            if (_end !== $undefined)
                throw $Error("missing end group");
            return message;
        };

        /**
         * Decodes a BossPartRuntime message from the specified reader or buffer, length delimited.
         * @function decodeDelimited
         * @memberof realtime.BossPartRuntime
         * @static
         * @param {$protobuf.Reader|Uint8Array} reader Reader or buffer to decode from
         * @returns {realtime.BossPartRuntime & realtime.BossPartRuntime.$Shape} BossPartRuntime
         * @throws {Error} If the payload is not a reader or valid buffer
         * @throws {$protobuf.util.ProtocolError} If required fields are missing
         */
        BossPartRuntime.decodeDelimited = function(reader) {
            if (!(reader instanceof $Reader))
                reader = new $Reader(reader);
            return this.decode(reader, reader.size());
        };

        /**
         * Verifies a BossPartRuntime message.
         * @function verify
         * @memberof realtime.BossPartRuntime
         * @static
         * @param {Object.<string,*>} message Plain object to verify
         * @returns {string|null} `null` if valid, otherwise the reason why it is not
         */
        BossPartRuntime.verify = function (message, _depth) {
            if (typeof message !== "object" || message === null)
                return "object expected";
            if (_depth === $undefined)
                _depth = 0;
            if (_depth > $util.recursionLimit)
                return "max depth exceeded";
            if (message.x != null && $Object.hasOwnProperty.call(message, "x"))
                if (!$util.isInteger(message.x))
                    return "x: integer expected";
            if (message.y != null && $Object.hasOwnProperty.call(message, "y"))
                if (!$util.isInteger(message.y))
                    return "y: integer expected";
            if (message.currentHp != null && $Object.hasOwnProperty.call(message, "currentHp"))
                if (!$util.isInteger(message.currentHp) && !(message.currentHp && $util.isInteger(message.currentHp.low) && $util.isInteger(message.currentHp.high)))
                    return "currentHp: integer|Long expected";
            if (message.alive != null && $Object.hasOwnProperty.call(message, "alive"))
                if (typeof message.alive !== "boolean")
                    return "alive: boolean expected";
            return null;
        };

        /**
         * Creates a BossPartRuntime message from a plain object. Also converts values to their respective internal types.
         * @function fromObject
         * @memberof realtime.BossPartRuntime
         * @static
         * @param {Object.<string,*>} object Plain object
         * @returns {realtime.BossPartRuntime} BossPartRuntime
         */
        BossPartRuntime.fromObject = function (object, _depth) {
            if (object instanceof $root.realtime.BossPartRuntime)
                return object;
            if (!$util.isObject(object))
                throw $TypeError(".realtime.BossPartRuntime: object expected");
            if (_depth === $undefined)
                _depth = 0;
            if (_depth > $util.recursionLimit)
                throw $Error("max depth exceeded");
            let message = new $root.realtime.BossPartRuntime();
            if (object.x != null)
                if ($Number(object.x) !== 0)
                    message.x = object.x | 0;
            if (object.y != null)
                if ($Number(object.y) !== 0)
                    message.y = object.y | 0;
            if (object.currentHp != null)
                if (typeof object.currentHp === "object" ? object.currentHp.low || object.currentHp.high : $Number(object.currentHp) !== 0)
                    if ($util.Long)
                        message.currentHp = $util.Long.fromValue(object.currentHp, false);
                    else if (typeof object.currentHp === "string")
                        message.currentHp = $parseInt(object.currentHp, 10);
                    else if (typeof object.currentHp === "number")
                        message.currentHp = object.currentHp;
                    else if (typeof object.currentHp === "object")
                        message.currentHp = new $util.LongBits(object.currentHp.low >>> 0, object.currentHp.high >>> 0).toNumber();
            if (object.alive != null)
                if (object.alive)
                    message.alive = $Boolean(object.alive);
            return message;
        };

        /**
         * Creates a plain object from a BossPartRuntime message. Also converts values to other types if specified.
         * @function toObject
         * @memberof realtime.BossPartRuntime
         * @static
         * @param {realtime.BossPartRuntime} message BossPartRuntime
         * @param {$protobuf.IConversionOptions} [options] Conversion options
         * @returns {Object.<string,*>} Plain object
         */
        BossPartRuntime.toObject = function (message, options, _depth) {
            if (!options)
                options = {};
            if (_depth === $undefined)
                _depth = 0;
            if (_depth > $util.recursionLimit)
                throw $Error("max depth exceeded");
            let object = {};
            if (options.defaults) {
                object.x = 0;
                object.y = 0;
                if ($util.Long) {
                    let long = new $util.Long(0, 0, false);
                    object.currentHp = options.longs === $String ? long.toString() : options.longs === $Number ? long.toNumber() : typeof $BigInt !== "undefined" && options.longs === $BigInt ? long.toBigInt() : long;
                } else
                    object.currentHp = options.longs === $String ? "0" : typeof $BigInt !== "undefined" && options.longs === $BigInt ? $BigInt("0") : 0;
                object.alive = false;
            }
            if (message.x != null && $Object.hasOwnProperty.call(message, "x"))
                object.x = message.x;
            if (message.y != null && $Object.hasOwnProperty.call(message, "y"))
                object.y = message.y;
            if (message.currentHp != null && $Object.hasOwnProperty.call(message, "currentHp"))
                if (typeof $BigInt !== "undefined" && options.longs === $BigInt)
                    object.currentHp = typeof message.currentHp === "number" ? $BigInt(message.currentHp) : $util.Long.fromBits(message.currentHp.low >>> 0, message.currentHp.high >>> 0, false).toBigInt();
                else if (typeof message.currentHp === "number")
                    object.currentHp = options.longs === $String ? $String(message.currentHp) : message.currentHp;
                else
                    object.currentHp = options.longs === $String ? $util.Long.prototype.toString.call(message.currentHp) : options.longs === $Number ? new $util.LongBits(message.currentHp.low >>> 0, message.currentHp.high >>> 0).toNumber() : message.currentHp;
            if (message.alive != null && $Object.hasOwnProperty.call(message, "alive"))
                object.alive = message.alive;
            return object;
        };

        /**
         * Converts this BossPartRuntime to JSON.
         * @function toJSON
         * @memberof realtime.BossPartRuntime
         * @instance
         * @returns {Object.<string,*>} JSON object
         */
        BossPartRuntime.prototype.toJSON = function() {
            return BossPartRuntime.toObject(this, $protobuf.util.toJSONOptions);
        };

        /**
         * Gets the type url for BossPartRuntime
         * @function getTypeUrl
         * @memberof realtime.BossPartRuntime
         * @static
         * @param {string} [prefix] Custom type url prefix, defaults to `"type.googleapis.com"`
         * @returns {string} The type url
         */
        BossPartRuntime.getTypeUrl = function(prefix) {
            if (prefix === $undefined)
                prefix = "type.googleapis.com";
            return prefix + "/realtime.BossPartRuntime";
        };

        return BossPartRuntime;
    })();

    realtime.BossRuntime = (function() {

        /**
         * Properties of a BossRuntime.
         * @typedef {Object} realtime.BossRuntime.$Properties
         * @property {string|null} [status] BossRuntime status
         * @property {number|Long|null} [currentHp] BossRuntime currentHp
         * @property {Array.<realtime.BossPartRuntime.$Properties>|null} [parts] BossRuntime parts
         * @property {number|Long|null} [defeatedAt] BossRuntime defeatedAt
         * @property {Array.<Uint8Array>} [$unknowns] Unknown fields preserved while decoding when enabled
         */

        /**
         * Properties of a BossRuntime.
         * @memberof realtime
         * @interface IBossRuntime
         * @augments realtime.BossRuntime.$Properties
         * @deprecated Use realtime.BossRuntime.$Properties instead.
         */

        /**
         * Shape of a BossRuntime.
         * @typedef {realtime.BossRuntime.$Properties} realtime.BossRuntime.$Shape
         */

        /**
         * Constructs a new BossRuntime.
         * @memberof realtime
         * @classdesc Represents a BossRuntime.
         * @constructor
         * @param {realtime.BossRuntime.$Properties=} [properties] Properties to set
         * @property {Array.<Uint8Array>} [$unknowns] Unknown fields preserved while decoding when enabled
         */
        const BossRuntime = function (properties) {
            this.parts = [];
            if (properties)
                for (let keys = $Object.keys(properties), i = 0; i < keys.length; ++i)
                    if (properties[keys[i]] != null && keys[i] !== "__proto__")
                        this[keys[i]] = properties[keys[i]];
        };

        /**
         * BossRuntime status.
         * @member {string} status
         * @memberof realtime.BossRuntime
         * @instance
         */
        BossRuntime.prototype.status = "";

        /**
         * BossRuntime currentHp.
         * @member {number|Long} currentHp
         * @memberof realtime.BossRuntime
         * @instance
         */
        BossRuntime.prototype.currentHp = $util.Long ? $util.Long.fromBits(0,0,false) : 0;

        /**
         * BossRuntime parts.
         * @member {Array.<realtime.BossPartRuntime.$Properties>} parts
         * @memberof realtime.BossRuntime
         * @instance
         */
        BossRuntime.prototype.parts = $util.emptyArray;

        /**
         * BossRuntime defeatedAt.
         * @member {number|Long} defeatedAt
         * @memberof realtime.BossRuntime
         * @instance
         */
        BossRuntime.prototype.defeatedAt = $util.Long ? $util.Long.fromBits(0,0,false) : 0;

        /**
         * Creates a new BossRuntime instance using the specified properties.
         * @function create
         * @memberof realtime.BossRuntime
         * @static
         * @param {realtime.BossRuntime.$Properties=} [properties] Properties to set
         * @returns {realtime.BossRuntime} BossRuntime instance
         * @type {{
         *   (properties: realtime.BossRuntime.$Shape): realtime.BossRuntime & realtime.BossRuntime.$Shape;
         *   (properties?: realtime.BossRuntime.$Properties): realtime.BossRuntime;
         * }}
         */
        BossRuntime.create = function(properties) {
            return new BossRuntime(properties);
        };

        /**
         * Encodes the specified BossRuntime message. Does not implicitly {@link realtime.BossRuntime.verify|verify} messages.
         * @function encode
         * @memberof realtime.BossRuntime
         * @static
         * @param {realtime.BossRuntime.$Properties} message BossRuntime message or plain object to encode
         * @param {$protobuf.Writer} [writer] Writer to encode to
         * @returns {$protobuf.Writer} Writer
         */
        BossRuntime.encode = function (message, writer, _depth) {
            if (!writer)
                writer = $Writer.create();
            if (_depth === $undefined)
                _depth = 0;
            if (_depth > $util.recursionLimit)
                throw $Error("max depth exceeded");
            if (message.status != null && $Object.hasOwnProperty.call(message, "status") && message.status !== "")
                writer.uint32(/* id 1, wireType 2 =*/10).string(message.status);
            if (message.currentHp != null && $Object.hasOwnProperty.call(message, "currentHp") && (typeof message.currentHp === "object" ? message.currentHp.low || message.currentHp.high : message.currentHp !== 0))
                writer.uint32(/* id 2, wireType 0 =*/16).int64(message.currentHp);
            if (message.parts != null && message.parts.length)
                for (let i = 0; i < message.parts.length; ++i)
                    $root.realtime.BossPartRuntime.encode(message.parts[i], writer.uint32(/* id 3, wireType 2 =*/26).fork(), _depth + 1).ldelim();
            if (message.defeatedAt != null && $Object.hasOwnProperty.call(message, "defeatedAt") && (typeof message.defeatedAt === "object" ? message.defeatedAt.low || message.defeatedAt.high : message.defeatedAt !== 0))
                writer.uint32(/* id 4, wireType 0 =*/32).int64(message.defeatedAt);
            if (message.$unknowns != null && $Object.hasOwnProperty.call(message, "$unknowns"))
                for (let i = 0; i < message.$unknowns.length; ++i)
                    writer.raw(message.$unknowns[i]);
            return writer;
        };

        /**
         * Encodes the specified BossRuntime message, length delimited. Does not implicitly {@link realtime.BossRuntime.verify|verify} messages.
         * @function encodeDelimited
         * @memberof realtime.BossRuntime
         * @static
         * @param {realtime.BossRuntime.$Properties} message BossRuntime message or plain object to encode
         * @param {$protobuf.Writer} [writer] Writer to encode to
         * @returns {$protobuf.Writer} Writer
         */
        BossRuntime.encodeDelimited = function(message, writer) {
            return this.encode(message, (writer || $Writer.create()).fork()).ldelim();
        };

        /**
         * Decodes a BossRuntime message from the specified reader or buffer.
         * @function decode
         * @memberof realtime.BossRuntime
         * @static
         * @param {$protobuf.Reader|Uint8Array} reader Reader or buffer to decode from
         * @param {number} [length] Message length if known beforehand
         * @returns {realtime.BossRuntime & realtime.BossRuntime.$Shape} BossRuntime
         * @throws {Error} If the payload is not a reader or valid buffer
         * @throws {$protobuf.util.ProtocolError} If required fields are missing
         */
        BossRuntime.decode = function (reader, length, _end, _depth, _target) {
            if (!(reader instanceof $Reader))
                reader = $Reader.create(reader);
            if (_depth === $undefined)
                _depth = 0;
            if (_depth > $Reader.recursionLimit)
                throw $Error("max depth exceeded");
            let end, message, value;
            if (length === $undefined)
                end = reader.len;
            else {
                end = reader.pos + length;
                if (end > reader.len)
                    throw $RangeError("index out of range");
                length = reader.len;
                reader.len = end;
            }
            message = _target || new $root.realtime.BossRuntime();
            while (reader.pos < end) {
                let start = reader.pos;
                let tag = reader.tag();
                if (tag === _end) {
                    _end = $undefined;
                    break;
                }
                let wireType = tag & 7;
                switch (tag >>>= 3) {
                case 1: {
                        if (wireType !== 2)
                            break;
                        if ((value = reader.stringVerify()).length)
                            message.status = value;
                        else
                            delete message.status;
                        continue;
                    }
                case 2: {
                        if (wireType !== 0)
                            break;
                        if (typeof (value = reader.int64()) === "object" ? value.low || value.high : value !== 0)
                            message.currentHp = value;
                        else
                            delete message.currentHp;
                        continue;
                    }
                case 3: {
                        if (wireType !== 2)
                            break;
                        if (!(message.parts && message.parts.length))
                            message.parts = [];
                        message.parts.push($root.realtime.BossPartRuntime.decode(reader, reader.size(), $undefined, _depth + 1));
                        continue;
                    }
                case 4: {
                        if (wireType !== 0)
                            break;
                        if (typeof (value = reader.int64()) === "object" ? value.low || value.high : value !== 0)
                            message.defeatedAt = value;
                        else
                            delete message.defeatedAt;
                        continue;
                    }
                }
                reader.skipType(wireType, _depth, tag);
                if (!reader.discardUnknown) {
                    $util.makeProp(message, "$unknowns", false);
                    (message.$unknowns || (message.$unknowns = [])).push(reader.raw(start, reader.pos));
                }
            }
            if (length !== $undefined) {
                if (reader.pos !== end)
                    throw $RangeError("index out of range");
                reader.len = length;
            }
            if (_end !== $undefined)
                throw $Error("missing end group");
            return message;
        };

        /**
         * Decodes a BossRuntime message from the specified reader or buffer, length delimited.
         * @function decodeDelimited
         * @memberof realtime.BossRuntime
         * @static
         * @param {$protobuf.Reader|Uint8Array} reader Reader or buffer to decode from
         * @returns {realtime.BossRuntime & realtime.BossRuntime.$Shape} BossRuntime
         * @throws {Error} If the payload is not a reader or valid buffer
         * @throws {$protobuf.util.ProtocolError} If required fields are missing
         */
        BossRuntime.decodeDelimited = function(reader) {
            if (!(reader instanceof $Reader))
                reader = new $Reader(reader);
            return this.decode(reader, reader.size());
        };

        /**
         * Verifies a BossRuntime message.
         * @function verify
         * @memberof realtime.BossRuntime
         * @static
         * @param {Object.<string,*>} message Plain object to verify
         * @returns {string|null} `null` if valid, otherwise the reason why it is not
         */
        BossRuntime.verify = function (message, _depth) {
            if (typeof message !== "object" || message === null)
                return "object expected";
            if (_depth === $undefined)
                _depth = 0;
            if (_depth > $util.recursionLimit)
                return "max depth exceeded";
            if (message.status != null && $Object.hasOwnProperty.call(message, "status"))
                if (!$util.isString(message.status))
                    return "status: string expected";
            if (message.currentHp != null && $Object.hasOwnProperty.call(message, "currentHp"))
                if (!$util.isInteger(message.currentHp) && !(message.currentHp && $util.isInteger(message.currentHp.low) && $util.isInteger(message.currentHp.high)))
                    return "currentHp: integer|Long expected";
            if (message.parts != null && $Object.hasOwnProperty.call(message, "parts")) {
                if (!$Array.isArray(message.parts))
                    return "parts: array expected";
                for (let i = 0; i < message.parts.length; ++i) {
                    let error = $root.realtime.BossPartRuntime.verify(message.parts[i], _depth + 1);
                    if (error)
                        return "parts." + error;
                }
            }
            if (message.defeatedAt != null && $Object.hasOwnProperty.call(message, "defeatedAt"))
                if (!$util.isInteger(message.defeatedAt) && !(message.defeatedAt && $util.isInteger(message.defeatedAt.low) && $util.isInteger(message.defeatedAt.high)))
                    return "defeatedAt: integer|Long expected";
            return null;
        };

        /**
         * Creates a BossRuntime message from a plain object. Also converts values to their respective internal types.
         * @function fromObject
         * @memberof realtime.BossRuntime
         * @static
         * @param {Object.<string,*>} object Plain object
         * @returns {realtime.BossRuntime} BossRuntime
         */
        BossRuntime.fromObject = function (object, _depth) {
            if (object instanceof $root.realtime.BossRuntime)
                return object;
            if (!$util.isObject(object))
                throw $TypeError(".realtime.BossRuntime: object expected");
            if (_depth === $undefined)
                _depth = 0;
            if (_depth > $util.recursionLimit)
                throw $Error("max depth exceeded");
            let message = new $root.realtime.BossRuntime();
            if (object.status != null)
                if (typeof object.status !== "string" || object.status.length)
                    message.status = $String(object.status);
            if (object.currentHp != null)
                if (typeof object.currentHp === "object" ? object.currentHp.low || object.currentHp.high : $Number(object.currentHp) !== 0)
                    if ($util.Long)
                        message.currentHp = $util.Long.fromValue(object.currentHp, false);
                    else if (typeof object.currentHp === "string")
                        message.currentHp = $parseInt(object.currentHp, 10);
                    else if (typeof object.currentHp === "number")
                        message.currentHp = object.currentHp;
                    else if (typeof object.currentHp === "object")
                        message.currentHp = new $util.LongBits(object.currentHp.low >>> 0, object.currentHp.high >>> 0).toNumber();
            if (object.parts) {
                if (!$Array.isArray(object.parts))
                    throw $TypeError(".realtime.BossRuntime.parts: array expected");
                message.parts = $Array(object.parts.length);
                for (let i = 0; i < object.parts.length; ++i) {
                    if (!$util.isObject(object.parts[i]))
                        throw $TypeError(".realtime.BossRuntime.parts: object expected");
                    message.parts[i] = $root.realtime.BossPartRuntime.fromObject(object.parts[i], _depth + 1);
                }
            }
            if (object.defeatedAt != null)
                if (typeof object.defeatedAt === "object" ? object.defeatedAt.low || object.defeatedAt.high : $Number(object.defeatedAt) !== 0)
                    if ($util.Long)
                        message.defeatedAt = $util.Long.fromValue(object.defeatedAt, false);
                    else if (typeof object.defeatedAt === "string")
                        message.defeatedAt = $parseInt(object.defeatedAt, 10);
                    else if (typeof object.defeatedAt === "number")
                        message.defeatedAt = object.defeatedAt;
                    else if (typeof object.defeatedAt === "object")
                        message.defeatedAt = new $util.LongBits(object.defeatedAt.low >>> 0, object.defeatedAt.high >>> 0).toNumber();
            return message;
        };

        /**
         * Creates a plain object from a BossRuntime message. Also converts values to other types if specified.
         * @function toObject
         * @memberof realtime.BossRuntime
         * @static
         * @param {realtime.BossRuntime} message BossRuntime
         * @param {$protobuf.IConversionOptions} [options] Conversion options
         * @returns {Object.<string,*>} Plain object
         */
        BossRuntime.toObject = function (message, options, _depth) {
            if (!options)
                options = {};
            if (_depth === $undefined)
                _depth = 0;
            if (_depth > $util.recursionLimit)
                throw $Error("max depth exceeded");
            let object = {};
            if (options.arrays || options.defaults)
                object.parts = [];
            if (options.defaults) {
                object.status = "";
                if ($util.Long) {
                    let long = new $util.Long(0, 0, false);
                    object.currentHp = options.longs === $String ? long.toString() : options.longs === $Number ? long.toNumber() : typeof $BigInt !== "undefined" && options.longs === $BigInt ? long.toBigInt() : long;
                } else
                    object.currentHp = options.longs === $String ? "0" : typeof $BigInt !== "undefined" && options.longs === $BigInt ? $BigInt("0") : 0;
                if ($util.Long) {
                    let long = new $util.Long(0, 0, false);
                    object.defeatedAt = options.longs === $String ? long.toString() : options.longs === $Number ? long.toNumber() : typeof $BigInt !== "undefined" && options.longs === $BigInt ? long.toBigInt() : long;
                } else
                    object.defeatedAt = options.longs === $String ? "0" : typeof $BigInt !== "undefined" && options.longs === $BigInt ? $BigInt("0") : 0;
            }
            if (message.status != null && $Object.hasOwnProperty.call(message, "status"))
                object.status = message.status;
            if (message.currentHp != null && $Object.hasOwnProperty.call(message, "currentHp"))
                if (typeof $BigInt !== "undefined" && options.longs === $BigInt)
                    object.currentHp = typeof message.currentHp === "number" ? $BigInt(message.currentHp) : $util.Long.fromBits(message.currentHp.low >>> 0, message.currentHp.high >>> 0, false).toBigInt();
                else if (typeof message.currentHp === "number")
                    object.currentHp = options.longs === $String ? $String(message.currentHp) : message.currentHp;
                else
                    object.currentHp = options.longs === $String ? $util.Long.prototype.toString.call(message.currentHp) : options.longs === $Number ? new $util.LongBits(message.currentHp.low >>> 0, message.currentHp.high >>> 0).toNumber() : message.currentHp;
            if (message.parts && message.parts.length) {
                object.parts = $Array(message.parts.length);
                for (let j = 0; j < message.parts.length; ++j)
                    object.parts[j] = $root.realtime.BossPartRuntime.toObject(message.parts[j], options, _depth + 1);
            }
            if (message.defeatedAt != null && $Object.hasOwnProperty.call(message, "defeatedAt"))
                if (typeof $BigInt !== "undefined" && options.longs === $BigInt)
                    object.defeatedAt = typeof message.defeatedAt === "number" ? $BigInt(message.defeatedAt) : $util.Long.fromBits(message.defeatedAt.low >>> 0, message.defeatedAt.high >>> 0, false).toBigInt();
                else if (typeof message.defeatedAt === "number")
                    object.defeatedAt = options.longs === $String ? $String(message.defeatedAt) : message.defeatedAt;
                else
                    object.defeatedAt = options.longs === $String ? $util.Long.prototype.toString.call(message.defeatedAt) : options.longs === $Number ? new $util.LongBits(message.defeatedAt.low >>> 0, message.defeatedAt.high >>> 0).toNumber() : message.defeatedAt;
            return object;
        };

        /**
         * Converts this BossRuntime to JSON.
         * @function toJSON
         * @memberof realtime.BossRuntime
         * @instance
         * @returns {Object.<string,*>} JSON object
         */
        BossRuntime.prototype.toJSON = function() {
            return BossRuntime.toObject(this, $protobuf.util.toJSONOptions);
        };

        /**
         * Gets the type url for BossRuntime
         * @function getTypeUrl
         * @memberof realtime.BossRuntime
         * @static
         * @param {string} [prefix] Custom type url prefix, defaults to `"type.googleapis.com"`
         * @returns {string} The type url
         */
        BossRuntime.getTypeUrl = function(prefix) {
            if (prefix === $undefined)
                prefix = "type.googleapis.com";
            return prefix + "/realtime.BossRuntime";
        };

        return BossRuntime;
    })();

    realtime.BossDelta = (function() {

        /**
         * Properties of a BossDelta.
         * @typedef {Object} realtime.BossDelta.$Properties
         * @property {number|Long|null} [totalVotes] BossDelta totalVotes
         * @property {string|null} [roomId] BossDelta roomId
         * @property {string|null} [bossId] BossDelta bossId
         * @property {number|Long|null} [bossVersion] BossDelta bossVersion
         * @property {realtime.BossRuntime.$Properties|null} [runtime] BossDelta runtime
         * @property {Array.<Uint8Array>} [$unknowns] Unknown fields preserved while decoding when enabled
         */

        /**
         * Properties of a BossDelta.
         * @memberof realtime
         * @interface IBossDelta
         * @augments realtime.BossDelta.$Properties
         * @deprecated Use realtime.BossDelta.$Properties instead.
         */

        /**
         * Shape of a BossDelta.
         * @typedef {realtime.BossDelta.$Properties} realtime.BossDelta.$Shape
         */

        /**
         * Constructs a new BossDelta.
         * @memberof realtime
         * @classdesc Represents a BossDelta.
         * @constructor
         * @param {realtime.BossDelta.$Properties=} [properties] Properties to set
         * @property {Array.<Uint8Array>} [$unknowns] Unknown fields preserved while decoding when enabled
         */
        const BossDelta = function (properties) {
            if (properties)
                for (let keys = $Object.keys(properties), i = 0; i < keys.length; ++i)
                    if (properties[keys[i]] != null && keys[i] !== "__proto__")
                        this[keys[i]] = properties[keys[i]];
        };

        /**
         * BossDelta totalVotes.
         * @member {number|Long} totalVotes
         * @memberof realtime.BossDelta
         * @instance
         */
        BossDelta.prototype.totalVotes = $util.Long ? $util.Long.fromBits(0,0,false) : 0;

        /**
         * BossDelta roomId.
         * @member {string} roomId
         * @memberof realtime.BossDelta
         * @instance
         */
        BossDelta.prototype.roomId = "";

        /**
         * BossDelta bossId.
         * @member {string} bossId
         * @memberof realtime.BossDelta
         * @instance
         */
        BossDelta.prototype.bossId = "";

        /**
         * BossDelta bossVersion.
         * @member {number|Long} bossVersion
         * @memberof realtime.BossDelta
         * @instance
         */
        BossDelta.prototype.bossVersion = $util.Long ? $util.Long.fromBits(0,0,false) : 0;

        /**
         * BossDelta runtime.
         * @member {realtime.BossRuntime.$Properties|null|undefined} runtime
         * @memberof realtime.BossDelta
         * @instance
         */
        BossDelta.prototype.runtime = null;

        /**
         * Creates a new BossDelta instance using the specified properties.
         * @function create
         * @memberof realtime.BossDelta
         * @static
         * @param {realtime.BossDelta.$Properties=} [properties] Properties to set
         * @returns {realtime.BossDelta} BossDelta instance
         * @type {{
         *   (properties: realtime.BossDelta.$Shape): realtime.BossDelta & realtime.BossDelta.$Shape;
         *   (properties?: realtime.BossDelta.$Properties): realtime.BossDelta;
         * }}
         */
        BossDelta.create = function(properties) {
            return new BossDelta(properties);
        };

        /**
         * Encodes the specified BossDelta message. Does not implicitly {@link realtime.BossDelta.verify|verify} messages.
         * @function encode
         * @memberof realtime.BossDelta
         * @static
         * @param {realtime.BossDelta.$Properties} message BossDelta message or plain object to encode
         * @param {$protobuf.Writer} [writer] Writer to encode to
         * @returns {$protobuf.Writer} Writer
         */
        BossDelta.encode = function (message, writer, _depth) {
            if (!writer)
                writer = $Writer.create();
            if (_depth === $undefined)
                _depth = 0;
            if (_depth > $util.recursionLimit)
                throw $Error("max depth exceeded");
            if (message.totalVotes != null && $Object.hasOwnProperty.call(message, "totalVotes") && (typeof message.totalVotes === "object" ? message.totalVotes.low || message.totalVotes.high : message.totalVotes !== 0))
                writer.uint32(/* id 1, wireType 0 =*/8).int64(message.totalVotes);
            if (message.roomId != null && $Object.hasOwnProperty.call(message, "roomId") && message.roomId !== "")
                writer.uint32(/* id 2, wireType 2 =*/18).string(message.roomId);
            if (message.bossId != null && $Object.hasOwnProperty.call(message, "bossId") && message.bossId !== "")
                writer.uint32(/* id 3, wireType 2 =*/26).string(message.bossId);
            if (message.bossVersion != null && $Object.hasOwnProperty.call(message, "bossVersion") && (typeof message.bossVersion === "object" ? message.bossVersion.low || message.bossVersion.high : message.bossVersion !== 0))
                writer.uint32(/* id 4, wireType 0 =*/32).int64(message.bossVersion);
            if (message.runtime != null && $Object.hasOwnProperty.call(message, "runtime"))
                $root.realtime.BossRuntime.encode(message.runtime, writer.uint32(/* id 5, wireType 2 =*/42).fork(), _depth + 1).ldelim();
            if (message.$unknowns != null && $Object.hasOwnProperty.call(message, "$unknowns"))
                for (let i = 0; i < message.$unknowns.length; ++i)
                    writer.raw(message.$unknowns[i]);
            return writer;
        };

        /**
         * Encodes the specified BossDelta message, length delimited. Does not implicitly {@link realtime.BossDelta.verify|verify} messages.
         * @function encodeDelimited
         * @memberof realtime.BossDelta
         * @static
         * @param {realtime.BossDelta.$Properties} message BossDelta message or plain object to encode
         * @param {$protobuf.Writer} [writer] Writer to encode to
         * @returns {$protobuf.Writer} Writer
         */
        BossDelta.encodeDelimited = function(message, writer) {
            return this.encode(message, (writer || $Writer.create()).fork()).ldelim();
        };

        /**
         * Decodes a BossDelta message from the specified reader or buffer.
         * @function decode
         * @memberof realtime.BossDelta
         * @static
         * @param {$protobuf.Reader|Uint8Array} reader Reader or buffer to decode from
         * @param {number} [length] Message length if known beforehand
         * @returns {realtime.BossDelta & realtime.BossDelta.$Shape} BossDelta
         * @throws {Error} If the payload is not a reader or valid buffer
         * @throws {$protobuf.util.ProtocolError} If required fields are missing
         */
        BossDelta.decode = function (reader, length, _end, _depth, _target) {
            if (!(reader instanceof $Reader))
                reader = $Reader.create(reader);
            if (_depth === $undefined)
                _depth = 0;
            if (_depth > $Reader.recursionLimit)
                throw $Error("max depth exceeded");
            let end, message, value;
            if (length === $undefined)
                end = reader.len;
            else {
                end = reader.pos + length;
                if (end > reader.len)
                    throw $RangeError("index out of range");
                length = reader.len;
                reader.len = end;
            }
            message = _target || new $root.realtime.BossDelta();
            while (reader.pos < end) {
                let start = reader.pos;
                let tag = reader.tag();
                if (tag === _end) {
                    _end = $undefined;
                    break;
                }
                let wireType = tag & 7;
                switch (tag >>>= 3) {
                case 1: {
                        if (wireType !== 0)
                            break;
                        if (typeof (value = reader.int64()) === "object" ? value.low || value.high : value !== 0)
                            message.totalVotes = value;
                        else
                            delete message.totalVotes;
                        continue;
                    }
                case 2: {
                        if (wireType !== 2)
                            break;
                        if ((value = reader.stringVerify()).length)
                            message.roomId = value;
                        else
                            delete message.roomId;
                        continue;
                    }
                case 3: {
                        if (wireType !== 2)
                            break;
                        if ((value = reader.stringVerify()).length)
                            message.bossId = value;
                        else
                            delete message.bossId;
                        continue;
                    }
                case 4: {
                        if (wireType !== 0)
                            break;
                        if (typeof (value = reader.int64()) === "object" ? value.low || value.high : value !== 0)
                            message.bossVersion = value;
                        else
                            delete message.bossVersion;
                        continue;
                    }
                case 5: {
                        if (wireType !== 2)
                            break;
                        message.runtime = $root.realtime.BossRuntime.decode(reader, reader.size(), $undefined, _depth + 1, message.runtime);
                        continue;
                    }
                }
                reader.skipType(wireType, _depth, tag);
                if (!reader.discardUnknown) {
                    $util.makeProp(message, "$unknowns", false);
                    (message.$unknowns || (message.$unknowns = [])).push(reader.raw(start, reader.pos));
                }
            }
            if (length !== $undefined) {
                if (reader.pos !== end)
                    throw $RangeError("index out of range");
                reader.len = length;
            }
            if (_end !== $undefined)
                throw $Error("missing end group");
            return message;
        };

        /**
         * Decodes a BossDelta message from the specified reader or buffer, length delimited.
         * @function decodeDelimited
         * @memberof realtime.BossDelta
         * @static
         * @param {$protobuf.Reader|Uint8Array} reader Reader or buffer to decode from
         * @returns {realtime.BossDelta & realtime.BossDelta.$Shape} BossDelta
         * @throws {Error} If the payload is not a reader or valid buffer
         * @throws {$protobuf.util.ProtocolError} If required fields are missing
         */
        BossDelta.decodeDelimited = function(reader) {
            if (!(reader instanceof $Reader))
                reader = new $Reader(reader);
            return this.decode(reader, reader.size());
        };

        /**
         * Verifies a BossDelta message.
         * @function verify
         * @memberof realtime.BossDelta
         * @static
         * @param {Object.<string,*>} message Plain object to verify
         * @returns {string|null} `null` if valid, otherwise the reason why it is not
         */
        BossDelta.verify = function (message, _depth) {
            if (typeof message !== "object" || message === null)
                return "object expected";
            if (_depth === $undefined)
                _depth = 0;
            if (_depth > $util.recursionLimit)
                return "max depth exceeded";
            if (message.totalVotes != null && $Object.hasOwnProperty.call(message, "totalVotes"))
                if (!$util.isInteger(message.totalVotes) && !(message.totalVotes && $util.isInteger(message.totalVotes.low) && $util.isInteger(message.totalVotes.high)))
                    return "totalVotes: integer|Long expected";
            if (message.roomId != null && $Object.hasOwnProperty.call(message, "roomId"))
                if (!$util.isString(message.roomId))
                    return "roomId: string expected";
            if (message.bossId != null && $Object.hasOwnProperty.call(message, "bossId"))
                if (!$util.isString(message.bossId))
                    return "bossId: string expected";
            if (message.bossVersion != null && $Object.hasOwnProperty.call(message, "bossVersion"))
                if (!$util.isInteger(message.bossVersion) && !(message.bossVersion && $util.isInteger(message.bossVersion.low) && $util.isInteger(message.bossVersion.high)))
                    return "bossVersion: integer|Long expected";
            if (message.runtime != null && $Object.hasOwnProperty.call(message, "runtime")) {
                let error = $root.realtime.BossRuntime.verify(message.runtime, _depth + 1);
                if (error)
                    return "runtime." + error;
            }
            return null;
        };

        /**
         * Creates a BossDelta message from a plain object. Also converts values to their respective internal types.
         * @function fromObject
         * @memberof realtime.BossDelta
         * @static
         * @param {Object.<string,*>} object Plain object
         * @returns {realtime.BossDelta} BossDelta
         */
        BossDelta.fromObject = function (object, _depth) {
            if (object instanceof $root.realtime.BossDelta)
                return object;
            if (!$util.isObject(object))
                throw $TypeError(".realtime.BossDelta: object expected");
            if (_depth === $undefined)
                _depth = 0;
            if (_depth > $util.recursionLimit)
                throw $Error("max depth exceeded");
            let message = new $root.realtime.BossDelta();
            if (object.totalVotes != null)
                if (typeof object.totalVotes === "object" ? object.totalVotes.low || object.totalVotes.high : $Number(object.totalVotes) !== 0)
                    if ($util.Long)
                        message.totalVotes = $util.Long.fromValue(object.totalVotes, false);
                    else if (typeof object.totalVotes === "string")
                        message.totalVotes = $parseInt(object.totalVotes, 10);
                    else if (typeof object.totalVotes === "number")
                        message.totalVotes = object.totalVotes;
                    else if (typeof object.totalVotes === "object")
                        message.totalVotes = new $util.LongBits(object.totalVotes.low >>> 0, object.totalVotes.high >>> 0).toNumber();
            if (object.roomId != null)
                if (typeof object.roomId !== "string" || object.roomId.length)
                    message.roomId = $String(object.roomId);
            if (object.bossId != null)
                if (typeof object.bossId !== "string" || object.bossId.length)
                    message.bossId = $String(object.bossId);
            if (object.bossVersion != null)
                if (typeof object.bossVersion === "object" ? object.bossVersion.low || object.bossVersion.high : $Number(object.bossVersion) !== 0)
                    if ($util.Long)
                        message.bossVersion = $util.Long.fromValue(object.bossVersion, false);
                    else if (typeof object.bossVersion === "string")
                        message.bossVersion = $parseInt(object.bossVersion, 10);
                    else if (typeof object.bossVersion === "number")
                        message.bossVersion = object.bossVersion;
                    else if (typeof object.bossVersion === "object")
                        message.bossVersion = new $util.LongBits(object.bossVersion.low >>> 0, object.bossVersion.high >>> 0).toNumber();
            if (object.runtime != null) {
                if (!$util.isObject(object.runtime))
                    throw $TypeError(".realtime.BossDelta.runtime: object expected");
                message.runtime = $root.realtime.BossRuntime.fromObject(object.runtime, _depth + 1);
            }
            return message;
        };

        /**
         * Creates a plain object from a BossDelta message. Also converts values to other types if specified.
         * @function toObject
         * @memberof realtime.BossDelta
         * @static
         * @param {realtime.BossDelta} message BossDelta
         * @param {$protobuf.IConversionOptions} [options] Conversion options
         * @returns {Object.<string,*>} Plain object
         */
        BossDelta.toObject = function (message, options, _depth) {
            if (!options)
                options = {};
            if (_depth === $undefined)
                _depth = 0;
            if (_depth > $util.recursionLimit)
                throw $Error("max depth exceeded");
            let object = {};
            if (options.defaults) {
                if ($util.Long) {
                    let long = new $util.Long(0, 0, false);
                    object.totalVotes = options.longs === $String ? long.toString() : options.longs === $Number ? long.toNumber() : typeof $BigInt !== "undefined" && options.longs === $BigInt ? long.toBigInt() : long;
                } else
                    object.totalVotes = options.longs === $String ? "0" : typeof $BigInt !== "undefined" && options.longs === $BigInt ? $BigInt("0") : 0;
                object.roomId = "";
                object.bossId = "";
                if ($util.Long) {
                    let long = new $util.Long(0, 0, false);
                    object.bossVersion = options.longs === $String ? long.toString() : options.longs === $Number ? long.toNumber() : typeof $BigInt !== "undefined" && options.longs === $BigInt ? long.toBigInt() : long;
                } else
                    object.bossVersion = options.longs === $String ? "0" : typeof $BigInt !== "undefined" && options.longs === $BigInt ? $BigInt("0") : 0;
                object.runtime = null;
            }
            if (message.totalVotes != null && $Object.hasOwnProperty.call(message, "totalVotes"))
                if (typeof $BigInt !== "undefined" && options.longs === $BigInt)
                    object.totalVotes = typeof message.totalVotes === "number" ? $BigInt(message.totalVotes) : $util.Long.fromBits(message.totalVotes.low >>> 0, message.totalVotes.high >>> 0, false).toBigInt();
                else if (typeof message.totalVotes === "number")
                    object.totalVotes = options.longs === $String ? $String(message.totalVotes) : message.totalVotes;
                else
                    object.totalVotes = options.longs === $String ? $util.Long.prototype.toString.call(message.totalVotes) : options.longs === $Number ? new $util.LongBits(message.totalVotes.low >>> 0, message.totalVotes.high >>> 0).toNumber() : message.totalVotes;
            if (message.roomId != null && $Object.hasOwnProperty.call(message, "roomId"))
                object.roomId = message.roomId;
            if (message.bossId != null && $Object.hasOwnProperty.call(message, "bossId"))
                object.bossId = message.bossId;
            if (message.bossVersion != null && $Object.hasOwnProperty.call(message, "bossVersion"))
                if (typeof $BigInt !== "undefined" && options.longs === $BigInt)
                    object.bossVersion = typeof message.bossVersion === "number" ? $BigInt(message.bossVersion) : $util.Long.fromBits(message.bossVersion.low >>> 0, message.bossVersion.high >>> 0, false).toBigInt();
                else if (typeof message.bossVersion === "number")
                    object.bossVersion = options.longs === $String ? $String(message.bossVersion) : message.bossVersion;
                else
                    object.bossVersion = options.longs === $String ? $util.Long.prototype.toString.call(message.bossVersion) : options.longs === $Number ? new $util.LongBits(message.bossVersion.low >>> 0, message.bossVersion.high >>> 0).toNumber() : message.bossVersion;
            if (message.runtime != null && $Object.hasOwnProperty.call(message, "runtime"))
                object.runtime = $root.realtime.BossRuntime.toObject(message.runtime, options, _depth + 1);
            return object;
        };

        /**
         * Converts this BossDelta to JSON.
         * @function toJSON
         * @memberof realtime.BossDelta
         * @instance
         * @returns {Object.<string,*>} JSON object
         */
        BossDelta.prototype.toJSON = function() {
            return BossDelta.toObject(this, $protobuf.util.toJSONOptions);
        };

        /**
         * Gets the type url for BossDelta
         * @function getTypeUrl
         * @memberof realtime.BossDelta
         * @static
         * @param {string} [prefix] Custom type url prefix, defaults to `"type.googleapis.com"`
         * @returns {string} The type url
         */
        BossDelta.getTypeUrl = function(prefix) {
            if (prefix === $undefined)
                prefix = "type.googleapis.com";
            return prefix + "/realtime.BossDelta";
        };

        return BossDelta;
    })();

    realtime.BossRuntimeV2 = (function() {

        /**
         * Properties of a BossRuntimeV2.
         * @typedef {Object} realtime.BossRuntimeV2.$Properties
         * @property {string|null} [status] BossRuntimeV2 status
         * @property {number|Long|null} [currentHp] BossRuntimeV2 currentHp
         * @property {Uint8Array|null} [slots] BossRuntimeV2 slots
         * @property {number|Long|null} [defeatedAt] BossRuntimeV2 defeatedAt
         * @property {Array.<number|Long>|null} [life] BossRuntimeV2 life
         * @property {Array.<Uint8Array>} [$unknowns] Unknown fields preserved while decoding when enabled
         */

        /**
         * Properties of a BossRuntimeV2.
         * @memberof realtime
         * @interface IBossRuntimeV2
         * @augments realtime.BossRuntimeV2.$Properties
         * @deprecated Use realtime.BossRuntimeV2.$Properties instead.
         */

        /**
         * Shape of a BossRuntimeV2.
         * @typedef {realtime.BossRuntimeV2.$Properties} realtime.BossRuntimeV2.$Shape
         */

        /**
         * Constructs a new BossRuntimeV2.
         * @memberof realtime
         * @classdesc Represents a BossRuntimeV2.
         * @constructor
         * @param {realtime.BossRuntimeV2.$Properties=} [properties] Properties to set
         * @property {Array.<Uint8Array>} [$unknowns] Unknown fields preserved while decoding when enabled
         */
        const BossRuntimeV2 = function (properties) {
            this.life = [];
            if (properties)
                for (let keys = $Object.keys(properties), i = 0; i < keys.length; ++i)
                    if (properties[keys[i]] != null && keys[i] !== "__proto__")
                        this[keys[i]] = properties[keys[i]];
        };

        /**
         * BossRuntimeV2 status.
         * @member {string} status
         * @memberof realtime.BossRuntimeV2
         * @instance
         */
        BossRuntimeV2.prototype.status = "";

        /**
         * BossRuntimeV2 currentHp.
         * @member {number|Long} currentHp
         * @memberof realtime.BossRuntimeV2
         * @instance
         */
        BossRuntimeV2.prototype.currentHp = $util.Long ? $util.Long.fromBits(0,0,false) : 0;

        /**
         * BossRuntimeV2 slots.
         * @member {Uint8Array} slots
         * @memberof realtime.BossRuntimeV2
         * @instance
         */
        BossRuntimeV2.prototype.slots = $util.newBuffer([]);

        /**
         * BossRuntimeV2 defeatedAt.
         * @member {number|Long} defeatedAt
         * @memberof realtime.BossRuntimeV2
         * @instance
         */
        BossRuntimeV2.prototype.defeatedAt = $util.Long ? $util.Long.fromBits(0,0,false) : 0;

        /**
         * BossRuntimeV2 life.
         * @member {Array.<number|Long>} life
         * @memberof realtime.BossRuntimeV2
         * @instance
         */
        BossRuntimeV2.prototype.life = $util.emptyArray;

        /**
         * Creates a new BossRuntimeV2 instance using the specified properties.
         * @function create
         * @memberof realtime.BossRuntimeV2
         * @static
         * @param {realtime.BossRuntimeV2.$Properties=} [properties] Properties to set
         * @returns {realtime.BossRuntimeV2} BossRuntimeV2 instance
         * @type {{
         *   (properties: realtime.BossRuntimeV2.$Shape): realtime.BossRuntimeV2 & realtime.BossRuntimeV2.$Shape;
         *   (properties?: realtime.BossRuntimeV2.$Properties): realtime.BossRuntimeV2;
         * }}
         */
        BossRuntimeV2.create = function(properties) {
            return new BossRuntimeV2(properties);
        };

        /**
         * Encodes the specified BossRuntimeV2 message. Does not implicitly {@link realtime.BossRuntimeV2.verify|verify} messages.
         * @function encode
         * @memberof realtime.BossRuntimeV2
         * @static
         * @param {realtime.BossRuntimeV2.$Properties} message BossRuntimeV2 message or plain object to encode
         * @param {$protobuf.Writer} [writer] Writer to encode to
         * @returns {$protobuf.Writer} Writer
         */
        BossRuntimeV2.encode = function (message, writer, _depth) {
            if (!writer)
                writer = $Writer.create();
            if (_depth === $undefined)
                _depth = 0;
            if (_depth > $util.recursionLimit)
                throw $Error("max depth exceeded");
            if (message.status != null && $Object.hasOwnProperty.call(message, "status") && message.status !== "")
                writer.uint32(/* id 1, wireType 2 =*/10).string(message.status);
            if (message.currentHp != null && $Object.hasOwnProperty.call(message, "currentHp") && (typeof message.currentHp === "object" ? message.currentHp.low || message.currentHp.high : message.currentHp !== 0))
                writer.uint32(/* id 2, wireType 0 =*/16).int64(message.currentHp);
            if (message.slots != null && $Object.hasOwnProperty.call(message, "slots") && message.slots.length)
                writer.uint32(/* id 3, wireType 2 =*/26).bytes(message.slots);
            if (message.defeatedAt != null && $Object.hasOwnProperty.call(message, "defeatedAt") && (typeof message.defeatedAt === "object" ? message.defeatedAt.low || message.defeatedAt.high : message.defeatedAt !== 0))
                writer.uint32(/* id 4, wireType 0 =*/32).int64(message.defeatedAt);
            if (message.life != null && message.life.length)
                writer.uint32(/* id 5, wireType 2 =*/42).int64s(message.life);
            if (message.$unknowns != null && $Object.hasOwnProperty.call(message, "$unknowns"))
                for (let i = 0; i < message.$unknowns.length; ++i)
                    writer.raw(message.$unknowns[i]);
            return writer;
        };

        /**
         * Encodes the specified BossRuntimeV2 message, length delimited. Does not implicitly {@link realtime.BossRuntimeV2.verify|verify} messages.
         * @function encodeDelimited
         * @memberof realtime.BossRuntimeV2
         * @static
         * @param {realtime.BossRuntimeV2.$Properties} message BossRuntimeV2 message or plain object to encode
         * @param {$protobuf.Writer} [writer] Writer to encode to
         * @returns {$protobuf.Writer} Writer
         */
        BossRuntimeV2.encodeDelimited = function(message, writer) {
            return this.encode(message, (writer || $Writer.create()).fork()).ldelim();
        };

        /**
         * Decodes a BossRuntimeV2 message from the specified reader or buffer.
         * @function decode
         * @memberof realtime.BossRuntimeV2
         * @static
         * @param {$protobuf.Reader|Uint8Array} reader Reader or buffer to decode from
         * @param {number} [length] Message length if known beforehand
         * @returns {realtime.BossRuntimeV2 & realtime.BossRuntimeV2.$Shape} BossRuntimeV2
         * @throws {Error} If the payload is not a reader or valid buffer
         * @throws {$protobuf.util.ProtocolError} If required fields are missing
         */
        BossRuntimeV2.decode = function (reader, length, _end, _depth, _target) {
            if (!(reader instanceof $Reader))
                reader = $Reader.create(reader);
            if (_depth === $undefined)
                _depth = 0;
            if (_depth > $Reader.recursionLimit)
                throw $Error("max depth exceeded");
            let end, message, value;
            if (length === $undefined)
                end = reader.len;
            else {
                end = reader.pos + length;
                if (end > reader.len)
                    throw $RangeError("index out of range");
                length = reader.len;
                reader.len = end;
            }
            message = _target || new $root.realtime.BossRuntimeV2();
            while (reader.pos < end) {
                let start = reader.pos;
                let tag = reader.tag();
                if (tag === _end) {
                    _end = $undefined;
                    break;
                }
                let wireType = tag & 7;
                switch (tag >>>= 3) {
                case 1: {
                        if (wireType !== 2)
                            break;
                        if ((value = reader.stringVerify()).length)
                            message.status = value;
                        else
                            delete message.status;
                        continue;
                    }
                case 2: {
                        if (wireType !== 0)
                            break;
                        if (typeof (value = reader.int64()) === "object" ? value.low || value.high : value !== 0)
                            message.currentHp = value;
                        else
                            delete message.currentHp;
                        continue;
                    }
                case 3: {
                        if (wireType !== 2)
                            break;
                        if ((value = reader.bytes()).length)
                            message.slots = value;
                        else
                            delete message.slots;
                        continue;
                    }
                case 4: {
                        if (wireType !== 0)
                            break;
                        if (typeof (value = reader.int64()) === "object" ? value.low || value.high : value !== 0)
                            message.defeatedAt = value;
                        else
                            delete message.defeatedAt;
                        continue;
                    }
                case 5: {
                        if (wireType === 2) {
                            if (!(message.life && message.life.length))
                                message.life = [];
                            reader.int64s(message.life);
                            continue;
                        }
                        if (wireType !== 0)
                            break;
                        if (!(message.life && message.life.length))
                            message.life = [];
                        message.life.push(reader.int64());
                        continue;
                    }
                }
                reader.skipType(wireType, _depth, tag);
                if (!reader.discardUnknown) {
                    $util.makeProp(message, "$unknowns", false);
                    (message.$unknowns || (message.$unknowns = [])).push(reader.raw(start, reader.pos));
                }
            }
            if (length !== $undefined) {
                if (reader.pos !== end)
                    throw $RangeError("index out of range");
                reader.len = length;
            }
            if (_end !== $undefined)
                throw $Error("missing end group");
            return message;
        };

        /**
         * Decodes a BossRuntimeV2 message from the specified reader or buffer, length delimited.
         * @function decodeDelimited
         * @memberof realtime.BossRuntimeV2
         * @static
         * @param {$protobuf.Reader|Uint8Array} reader Reader or buffer to decode from
         * @returns {realtime.BossRuntimeV2 & realtime.BossRuntimeV2.$Shape} BossRuntimeV2
         * @throws {Error} If the payload is not a reader or valid buffer
         * @throws {$protobuf.util.ProtocolError} If required fields are missing
         */
        BossRuntimeV2.decodeDelimited = function(reader) {
            if (!(reader instanceof $Reader))
                reader = new $Reader(reader);
            return this.decode(reader, reader.size());
        };

        /**
         * Verifies a BossRuntimeV2 message.
         * @function verify
         * @memberof realtime.BossRuntimeV2
         * @static
         * @param {Object.<string,*>} message Plain object to verify
         * @returns {string|null} `null` if valid, otherwise the reason why it is not
         */
        BossRuntimeV2.verify = function (message, _depth) {
            if (typeof message !== "object" || message === null)
                return "object expected";
            if (_depth === $undefined)
                _depth = 0;
            if (_depth > $util.recursionLimit)
                return "max depth exceeded";
            if (message.status != null && $Object.hasOwnProperty.call(message, "status"))
                if (!$util.isString(message.status))
                    return "status: string expected";
            if (message.currentHp != null && $Object.hasOwnProperty.call(message, "currentHp"))
                if (!$util.isInteger(message.currentHp) && !(message.currentHp && $util.isInteger(message.currentHp.low) && $util.isInteger(message.currentHp.high)))
                    return "currentHp: integer|Long expected";
            if (message.slots != null && $Object.hasOwnProperty.call(message, "slots"))
                if (!(message.slots && typeof message.slots.length === "number" || $util.isString(message.slots)))
                    return "slots: buffer expected";
            if (message.defeatedAt != null && $Object.hasOwnProperty.call(message, "defeatedAt"))
                if (!$util.isInteger(message.defeatedAt) && !(message.defeatedAt && $util.isInteger(message.defeatedAt.low) && $util.isInteger(message.defeatedAt.high)))
                    return "defeatedAt: integer|Long expected";
            if (message.life != null && $Object.hasOwnProperty.call(message, "life")) {
                if (!$Array.isArray(message.life))
                    return "life: array expected";
                for (let i = 0; i < message.life.length; ++i)
                    if (!$util.isInteger(message.life[i]) && !(message.life[i] && $util.isInteger(message.life[i].low) && $util.isInteger(message.life[i].high)))
                        return "life: integer|Long[] expected";
            }
            return null;
        };

        /**
         * Creates a BossRuntimeV2 message from a plain object. Also converts values to their respective internal types.
         * @function fromObject
         * @memberof realtime.BossRuntimeV2
         * @static
         * @param {Object.<string,*>} object Plain object
         * @returns {realtime.BossRuntimeV2} BossRuntimeV2
         */
        BossRuntimeV2.fromObject = function (object, _depth) {
            if (object instanceof $root.realtime.BossRuntimeV2)
                return object;
            if (!$util.isObject(object))
                throw $TypeError(".realtime.BossRuntimeV2: object expected");
            if (_depth === $undefined)
                _depth = 0;
            if (_depth > $util.recursionLimit)
                throw $Error("max depth exceeded");
            let message = new $root.realtime.BossRuntimeV2();
            if (object.status != null)
                if (typeof object.status !== "string" || object.status.length)
                    message.status = $String(object.status);
            if (object.currentHp != null)
                if (typeof object.currentHp === "object" ? object.currentHp.low || object.currentHp.high : $Number(object.currentHp) !== 0)
                    if ($util.Long)
                        message.currentHp = $util.Long.fromValue(object.currentHp, false);
                    else if (typeof object.currentHp === "string")
                        message.currentHp = $parseInt(object.currentHp, 10);
                    else if (typeof object.currentHp === "number")
                        message.currentHp = object.currentHp;
                    else if (typeof object.currentHp === "object")
                        message.currentHp = new $util.LongBits(object.currentHp.low >>> 0, object.currentHp.high >>> 0).toNumber();
            if (object.slots != null)
                if (object.slots.length)
                    if (typeof object.slots === "string")
                        $util.base64.decode(object.slots, message.slots = $util.newBuffer($util.base64.length(object.slots)), 0);
                    else if (object.slots.length >= 0)
                        message.slots = object.slots;
            if (object.defeatedAt != null)
                if (typeof object.defeatedAt === "object" ? object.defeatedAt.low || object.defeatedAt.high : $Number(object.defeatedAt) !== 0)
                    if ($util.Long)
                        message.defeatedAt = $util.Long.fromValue(object.defeatedAt, false);
                    else if (typeof object.defeatedAt === "string")
                        message.defeatedAt = $parseInt(object.defeatedAt, 10);
                    else if (typeof object.defeatedAt === "number")
                        message.defeatedAt = object.defeatedAt;
                    else if (typeof object.defeatedAt === "object")
                        message.defeatedAt = new $util.LongBits(object.defeatedAt.low >>> 0, object.defeatedAt.high >>> 0).toNumber();
            if (object.life) {
                if (!$Array.isArray(object.life))
                    throw $TypeError(".realtime.BossRuntimeV2.life: array expected");
                message.life = $Array(object.life.length);
                for (let i = 0; i < object.life.length; ++i)
                    if ($util.Long)
                        message.life[i] = $util.Long.fromValue(object.life[i], false);
                    else if (typeof object.life[i] === "string")
                        message.life[i] = $parseInt(object.life[i], 10);
                    else if (typeof object.life[i] === "number")
                        message.life[i] = object.life[i];
                    else if (typeof object.life[i] === "object")
                        message.life[i] = new $util.LongBits(object.life[i].low >>> 0, object.life[i].high >>> 0).toNumber();
            }
            return message;
        };

        /**
         * Creates a plain object from a BossRuntimeV2 message. Also converts values to other types if specified.
         * @function toObject
         * @memberof realtime.BossRuntimeV2
         * @static
         * @param {realtime.BossRuntimeV2} message BossRuntimeV2
         * @param {$protobuf.IConversionOptions} [options] Conversion options
         * @returns {Object.<string,*>} Plain object
         */
        BossRuntimeV2.toObject = function (message, options, _depth) {
            if (!options)
                options = {};
            if (_depth === $undefined)
                _depth = 0;
            if (_depth > $util.recursionLimit)
                throw $Error("max depth exceeded");
            let object = {};
            if (options.arrays || options.defaults)
                object.life = [];
            if (options.defaults) {
                object.status = "";
                if ($util.Long) {
                    let long = new $util.Long(0, 0, false);
                    object.currentHp = options.longs === $String ? long.toString() : options.longs === $Number ? long.toNumber() : typeof $BigInt !== "undefined" && options.longs === $BigInt ? long.toBigInt() : long;
                } else
                    object.currentHp = options.longs === $String ? "0" : typeof $BigInt !== "undefined" && options.longs === $BigInt ? $BigInt("0") : 0;
                if (options.bytes === $String)
                    object.slots = "";
                else {
                    object.slots = [];
                    if (options.bytes !== $Array)
                        object.slots = $util.newBuffer(object.slots);
                }
                if ($util.Long) {
                    let long = new $util.Long(0, 0, false);
                    object.defeatedAt = options.longs === $String ? long.toString() : options.longs === $Number ? long.toNumber() : typeof $BigInt !== "undefined" && options.longs === $BigInt ? long.toBigInt() : long;
                } else
                    object.defeatedAt = options.longs === $String ? "0" : typeof $BigInt !== "undefined" && options.longs === $BigInt ? $BigInt("0") : 0;
            }
            if (message.status != null && $Object.hasOwnProperty.call(message, "status"))
                object.status = message.status;
            if (message.currentHp != null && $Object.hasOwnProperty.call(message, "currentHp"))
                if (typeof $BigInt !== "undefined" && options.longs === $BigInt)
                    object.currentHp = typeof message.currentHp === "number" ? $BigInt(message.currentHp) : $util.Long.fromBits(message.currentHp.low >>> 0, message.currentHp.high >>> 0, false).toBigInt();
                else if (typeof message.currentHp === "number")
                    object.currentHp = options.longs === $String ? $String(message.currentHp) : message.currentHp;
                else
                    object.currentHp = options.longs === $String ? $util.Long.prototype.toString.call(message.currentHp) : options.longs === $Number ? new $util.LongBits(message.currentHp.low >>> 0, message.currentHp.high >>> 0).toNumber() : message.currentHp;
            if (message.slots != null && $Object.hasOwnProperty.call(message, "slots"))
                object.slots = options.bytes === $String ? $util.base64.encode(message.slots, 0, message.slots.length) : options.bytes === $Array ? $Array.prototype.slice.call(message.slots) : message.slots;
            if (message.defeatedAt != null && $Object.hasOwnProperty.call(message, "defeatedAt"))
                if (typeof $BigInt !== "undefined" && options.longs === $BigInt)
                    object.defeatedAt = typeof message.defeatedAt === "number" ? $BigInt(message.defeatedAt) : $util.Long.fromBits(message.defeatedAt.low >>> 0, message.defeatedAt.high >>> 0, false).toBigInt();
                else if (typeof message.defeatedAt === "number")
                    object.defeatedAt = options.longs === $String ? $String(message.defeatedAt) : message.defeatedAt;
                else
                    object.defeatedAt = options.longs === $String ? $util.Long.prototype.toString.call(message.defeatedAt) : options.longs === $Number ? new $util.LongBits(message.defeatedAt.low >>> 0, message.defeatedAt.high >>> 0).toNumber() : message.defeatedAt;
            if (message.life && message.life.length) {
                object.life = $Array(message.life.length);
                for (let j = 0; j < message.life.length; ++j)
                    if (typeof $BigInt !== "undefined" && options.longs === $BigInt)
                        object.life[j] = typeof message.life[j] === "number" ? $BigInt(message.life[j]) : $util.Long.fromBits(message.life[j].low >>> 0, message.life[j].high >>> 0, false).toBigInt();
                    else if (typeof message.life[j] === "number")
                        object.life[j] = options.longs === $String ? $String(message.life[j]) : message.life[j];
                    else
                        object.life[j] = options.longs === $String ? $util.Long.prototype.toString.call(message.life[j]) : options.longs === $Number ? new $util.LongBits(message.life[j].low >>> 0, message.life[j].high >>> 0).toNumber() : message.life[j];
            }
            return object;
        };

        /**
         * Converts this BossRuntimeV2 to JSON.
         * @function toJSON
         * @memberof realtime.BossRuntimeV2
         * @instance
         * @returns {Object.<string,*>} JSON object
         */
        BossRuntimeV2.prototype.toJSON = function() {
            return BossRuntimeV2.toObject(this, $protobuf.util.toJSONOptions);
        };

        /**
         * Gets the type url for BossRuntimeV2
         * @function getTypeUrl
         * @memberof realtime.BossRuntimeV2
         * @static
         * @param {string} [prefix] Custom type url prefix, defaults to `"type.googleapis.com"`
         * @returns {string} The type url
         */
        BossRuntimeV2.getTypeUrl = function(prefix) {
            if (prefix === $undefined)
                prefix = "type.googleapis.com";
            return prefix + "/realtime.BossRuntimeV2";
        };

        return BossRuntimeV2;
    })();

    realtime.BossDeltaV2 = (function() {

        /**
         * Properties of a BossDeltaV2.
         * @typedef {Object} realtime.BossDeltaV2.$Properties
         * @property {number|Long|null} [totalVotes] BossDeltaV2 totalVotes
         * @property {string|null} [roomId] BossDeltaV2 roomId
         * @property {string|null} [bossId] BossDeltaV2 bossId
         * @property {number|Long|null} [bossVersion] BossDeltaV2 bossVersion
         * @property {realtime.BossRuntimeV2.$Properties|null} [runtime] BossDeltaV2 runtime
         * @property {number|Long|null} [baseVersion] BossDeltaV2 baseVersion
         * @property {boolean|null} [full] BossDeltaV2 full
         * @property {number|Long|null} [epoch] BossDeltaV2 epoch
         * @property {Array.<Uint8Array>} [$unknowns] Unknown fields preserved while decoding when enabled
         */

        /**
         * Properties of a BossDeltaV2.
         * @memberof realtime
         * @interface IBossDeltaV2
         * @augments realtime.BossDeltaV2.$Properties
         * @deprecated Use realtime.BossDeltaV2.$Properties instead.
         */

        /**
         * Shape of a BossDeltaV2.
         * @typedef {realtime.BossDeltaV2.$Properties} realtime.BossDeltaV2.$Shape
         */

        /**
         * Constructs a new BossDeltaV2.
         * @memberof realtime
         * @classdesc Represents a BossDeltaV2.
         * @constructor
         * @param {realtime.BossDeltaV2.$Properties=} [properties] Properties to set
         * @property {Array.<Uint8Array>} [$unknowns] Unknown fields preserved while decoding when enabled
         */
        const BossDeltaV2 = function (properties) {
            if (properties)
                for (let keys = $Object.keys(properties), i = 0; i < keys.length; ++i)
                    if (properties[keys[i]] != null && keys[i] !== "__proto__")
                        this[keys[i]] = properties[keys[i]];
        };

        /**
         * BossDeltaV2 totalVotes.
         * @member {number|Long} totalVotes
         * @memberof realtime.BossDeltaV2
         * @instance
         */
        BossDeltaV2.prototype.totalVotes = $util.Long ? $util.Long.fromBits(0,0,false) : 0;

        /**
         * BossDeltaV2 roomId.
         * @member {string} roomId
         * @memberof realtime.BossDeltaV2
         * @instance
         */
        BossDeltaV2.prototype.roomId = "";

        /**
         * BossDeltaV2 bossId.
         * @member {string} bossId
         * @memberof realtime.BossDeltaV2
         * @instance
         */
        BossDeltaV2.prototype.bossId = "";

        /**
         * BossDeltaV2 bossVersion.
         * @member {number|Long} bossVersion
         * @memberof realtime.BossDeltaV2
         * @instance
         */
        BossDeltaV2.prototype.bossVersion = $util.Long ? $util.Long.fromBits(0,0,false) : 0;

        /**
         * BossDeltaV2 runtime.
         * @member {realtime.BossRuntimeV2.$Properties|null|undefined} runtime
         * @memberof realtime.BossDeltaV2
         * @instance
         */
        BossDeltaV2.prototype.runtime = null;

        /**
         * BossDeltaV2 baseVersion.
         * @member {number|Long} baseVersion
         * @memberof realtime.BossDeltaV2
         * @instance
         */
        BossDeltaV2.prototype.baseVersion = $util.Long ? $util.Long.fromBits(0,0,false) : 0;

        /**
         * BossDeltaV2 full.
         * @member {boolean} full
         * @memberof realtime.BossDeltaV2
         * @instance
         */
        BossDeltaV2.prototype.full = false;

        /**
         * BossDeltaV2 epoch.
         * @member {number|Long} epoch
         * @memberof realtime.BossDeltaV2
         * @instance
         */
        BossDeltaV2.prototype.epoch = $util.Long ? $util.Long.fromBits(0,0,false) : 0;

        /**
         * Creates a new BossDeltaV2 instance using the specified properties.
         * @function create
         * @memberof realtime.BossDeltaV2
         * @static
         * @param {realtime.BossDeltaV2.$Properties=} [properties] Properties to set
         * @returns {realtime.BossDeltaV2} BossDeltaV2 instance
         * @type {{
         *   (properties: realtime.BossDeltaV2.$Shape): realtime.BossDeltaV2 & realtime.BossDeltaV2.$Shape;
         *   (properties?: realtime.BossDeltaV2.$Properties): realtime.BossDeltaV2;
         * }}
         */
        BossDeltaV2.create = function(properties) {
            return new BossDeltaV2(properties);
        };

        /**
         * Encodes the specified BossDeltaV2 message. Does not implicitly {@link realtime.BossDeltaV2.verify|verify} messages.
         * @function encode
         * @memberof realtime.BossDeltaV2
         * @static
         * @param {realtime.BossDeltaV2.$Properties} message BossDeltaV2 message or plain object to encode
         * @param {$protobuf.Writer} [writer] Writer to encode to
         * @returns {$protobuf.Writer} Writer
         */
        BossDeltaV2.encode = function (message, writer, _depth) {
            if (!writer)
                writer = $Writer.create();
            if (_depth === $undefined)
                _depth = 0;
            if (_depth > $util.recursionLimit)
                throw $Error("max depth exceeded");
            if (message.totalVotes != null && $Object.hasOwnProperty.call(message, "totalVotes") && (typeof message.totalVotes === "object" ? message.totalVotes.low || message.totalVotes.high : message.totalVotes !== 0))
                writer.uint32(/* id 1, wireType 0 =*/8).int64(message.totalVotes);
            if (message.roomId != null && $Object.hasOwnProperty.call(message, "roomId") && message.roomId !== "")
                writer.uint32(/* id 2, wireType 2 =*/18).string(message.roomId);
            if (message.bossId != null && $Object.hasOwnProperty.call(message, "bossId") && message.bossId !== "")
                writer.uint32(/* id 3, wireType 2 =*/26).string(message.bossId);
            if (message.bossVersion != null && $Object.hasOwnProperty.call(message, "bossVersion") && (typeof message.bossVersion === "object" ? message.bossVersion.low || message.bossVersion.high : message.bossVersion !== 0))
                writer.uint32(/* id 4, wireType 0 =*/32).int64(message.bossVersion);
            if (message.runtime != null && $Object.hasOwnProperty.call(message, "runtime"))
                $root.realtime.BossRuntimeV2.encode(message.runtime, writer.uint32(/* id 5, wireType 2 =*/42).fork(), _depth + 1).ldelim();
            if (message.baseVersion != null && $Object.hasOwnProperty.call(message, "baseVersion") && (typeof message.baseVersion === "object" ? message.baseVersion.low || message.baseVersion.high : message.baseVersion !== 0))
                writer.uint32(/* id 6, wireType 0 =*/48).int64(message.baseVersion);
            if (message.full != null && $Object.hasOwnProperty.call(message, "full") && message.full !== false)
                writer.uint32(/* id 7, wireType 0 =*/56).bool(message.full);
            if (message.epoch != null && $Object.hasOwnProperty.call(message, "epoch") && (typeof message.epoch === "object" ? message.epoch.low || message.epoch.high : message.epoch !== 0))
                writer.uint32(/* id 8, wireType 0 =*/64).int64(message.epoch);
            if (message.$unknowns != null && $Object.hasOwnProperty.call(message, "$unknowns"))
                for (let i = 0; i < message.$unknowns.length; ++i)
                    writer.raw(message.$unknowns[i]);
            return writer;
        };

        /**
         * Encodes the specified BossDeltaV2 message, length delimited. Does not implicitly {@link realtime.BossDeltaV2.verify|verify} messages.
         * @function encodeDelimited
         * @memberof realtime.BossDeltaV2
         * @static
         * @param {realtime.BossDeltaV2.$Properties} message BossDeltaV2 message or plain object to encode
         * @param {$protobuf.Writer} [writer] Writer to encode to
         * @returns {$protobuf.Writer} Writer
         */
        BossDeltaV2.encodeDelimited = function(message, writer) {
            return this.encode(message, (writer || $Writer.create()).fork()).ldelim();
        };

        /**
         * Decodes a BossDeltaV2 message from the specified reader or buffer.
         * @function decode
         * @memberof realtime.BossDeltaV2
         * @static
         * @param {$protobuf.Reader|Uint8Array} reader Reader or buffer to decode from
         * @param {number} [length] Message length if known beforehand
         * @returns {realtime.BossDeltaV2 & realtime.BossDeltaV2.$Shape} BossDeltaV2
         * @throws {Error} If the payload is not a reader or valid buffer
         * @throws {$protobuf.util.ProtocolError} If required fields are missing
         */
        BossDeltaV2.decode = function (reader, length, _end, _depth, _target) {
            if (!(reader instanceof $Reader))
                reader = $Reader.create(reader);
            if (_depth === $undefined)
                _depth = 0;
            if (_depth > $Reader.recursionLimit)
                throw $Error("max depth exceeded");
            let end, message, value;
            if (length === $undefined)
                end = reader.len;
            else {
                end = reader.pos + length;
                if (end > reader.len)
                    throw $RangeError("index out of range");
                length = reader.len;
                reader.len = end;
            }
            message = _target || new $root.realtime.BossDeltaV2();
            while (reader.pos < end) {
                let start = reader.pos;
                let tag = reader.tag();
                if (tag === _end) {
                    _end = $undefined;
                    break;
                }
                let wireType = tag & 7;
                switch (tag >>>= 3) {
                case 1: {
                        if (wireType !== 0)
                            break;
                        if (typeof (value = reader.int64()) === "object" ? value.low || value.high : value !== 0)
                            message.totalVotes = value;
                        else
                            delete message.totalVotes;
                        continue;
                    }
                case 2: {
                        if (wireType !== 2)
                            break;
                        if ((value = reader.stringVerify()).length)
                            message.roomId = value;
                        else
                            delete message.roomId;
                        continue;
                    }
                case 3: {
                        if (wireType !== 2)
                            break;
                        if ((value = reader.stringVerify()).length)
                            message.bossId = value;
                        else
                            delete message.bossId;
                        continue;
                    }
                case 4: {
                        if (wireType !== 0)
                            break;
                        if (typeof (value = reader.int64()) === "object" ? value.low || value.high : value !== 0)
                            message.bossVersion = value;
                        else
                            delete message.bossVersion;
                        continue;
                    }
                case 5: {
                        if (wireType !== 2)
                            break;
                        message.runtime = $root.realtime.BossRuntimeV2.decode(reader, reader.size(), $undefined, _depth + 1, message.runtime);
                        continue;
                    }
                case 6: {
                        if (wireType !== 0)
                            break;
                        if (typeof (value = reader.int64()) === "object" ? value.low || value.high : value !== 0)
                            message.baseVersion = value;
                        else
                            delete message.baseVersion;
                        continue;
                    }
                case 7: {
                        if (wireType !== 0)
                            break;
                        if (value = reader.bool())
                            message.full = value;
                        else
                            delete message.full;
                        continue;
                    }
                case 8: {
                        if (wireType !== 0)
                            break;
                        if (typeof (value = reader.int64()) === "object" ? value.low || value.high : value !== 0)
                            message.epoch = value;
                        else
                            delete message.epoch;
                        continue;
                    }
                }
                reader.skipType(wireType, _depth, tag);
                if (!reader.discardUnknown) {
                    $util.makeProp(message, "$unknowns", false);
                    (message.$unknowns || (message.$unknowns = [])).push(reader.raw(start, reader.pos));
                }
            }
            if (length !== $undefined) {
                if (reader.pos !== end)
                    throw $RangeError("index out of range");
                reader.len = length;
            }
            if (_end !== $undefined)
                throw $Error("missing end group");
            return message;
        };

        /**
         * Decodes a BossDeltaV2 message from the specified reader or buffer, length delimited.
         * @function decodeDelimited
         * @memberof realtime.BossDeltaV2
         * @static
         * @param {$protobuf.Reader|Uint8Array} reader Reader or buffer to decode from
         * @returns {realtime.BossDeltaV2 & realtime.BossDeltaV2.$Shape} BossDeltaV2
         * @throws {Error} If the payload is not a reader or valid buffer
         * @throws {$protobuf.util.ProtocolError} If required fields are missing
         */
        BossDeltaV2.decodeDelimited = function(reader) {
            if (!(reader instanceof $Reader))
                reader = new $Reader(reader);
            return this.decode(reader, reader.size());
        };

        /**
         * Verifies a BossDeltaV2 message.
         * @function verify
         * @memberof realtime.BossDeltaV2
         * @static
         * @param {Object.<string,*>} message Plain object to verify
         * @returns {string|null} `null` if valid, otherwise the reason why it is not
         */
        BossDeltaV2.verify = function (message, _depth) {
            if (typeof message !== "object" || message === null)
                return "object expected";
            if (_depth === $undefined)
                _depth = 0;
            if (_depth > $util.recursionLimit)
                return "max depth exceeded";
            if (message.totalVotes != null && $Object.hasOwnProperty.call(message, "totalVotes"))
                if (!$util.isInteger(message.totalVotes) && !(message.totalVotes && $util.isInteger(message.totalVotes.low) && $util.isInteger(message.totalVotes.high)))
                    return "totalVotes: integer|Long expected";
            if (message.roomId != null && $Object.hasOwnProperty.call(message, "roomId"))
                if (!$util.isString(message.roomId))
                    return "roomId: string expected";
            if (message.bossId != null && $Object.hasOwnProperty.call(message, "bossId"))
                if (!$util.isString(message.bossId))
                    return "bossId: string expected";
            if (message.bossVersion != null && $Object.hasOwnProperty.call(message, "bossVersion"))
                if (!$util.isInteger(message.bossVersion) && !(message.bossVersion && $util.isInteger(message.bossVersion.low) && $util.isInteger(message.bossVersion.high)))
                    return "bossVersion: integer|Long expected";
            if (message.runtime != null && $Object.hasOwnProperty.call(message, "runtime")) {
                let error = $root.realtime.BossRuntimeV2.verify(message.runtime, _depth + 1);
                if (error)
                    return "runtime." + error;
            }
            if (message.baseVersion != null && $Object.hasOwnProperty.call(message, "baseVersion"))
                if (!$util.isInteger(message.baseVersion) && !(message.baseVersion && $util.isInteger(message.baseVersion.low) && $util.isInteger(message.baseVersion.high)))
                    return "baseVersion: integer|Long expected";
            if (message.full != null && $Object.hasOwnProperty.call(message, "full"))
                if (typeof message.full !== "boolean")
                    return "full: boolean expected";
            if (message.epoch != null && $Object.hasOwnProperty.call(message, "epoch"))
                if (!$util.isInteger(message.epoch) && !(message.epoch && $util.isInteger(message.epoch.low) && $util.isInteger(message.epoch.high)))
                    return "epoch: integer|Long expected";
            return null;
        };

        /**
         * Creates a BossDeltaV2 message from a plain object. Also converts values to their respective internal types.
         * @function fromObject
         * @memberof realtime.BossDeltaV2
         * @static
         * @param {Object.<string,*>} object Plain object
         * @returns {realtime.BossDeltaV2} BossDeltaV2
         */
        BossDeltaV2.fromObject = function (object, _depth) {
            if (object instanceof $root.realtime.BossDeltaV2)
                return object;
            if (!$util.isObject(object))
                throw $TypeError(".realtime.BossDeltaV2: object expected");
            if (_depth === $undefined)
                _depth = 0;
            if (_depth > $util.recursionLimit)
                throw $Error("max depth exceeded");
            let message = new $root.realtime.BossDeltaV2();
            if (object.totalVotes != null)
                if (typeof object.totalVotes === "object" ? object.totalVotes.low || object.totalVotes.high : $Number(object.totalVotes) !== 0)
                    if ($util.Long)
                        message.totalVotes = $util.Long.fromValue(object.totalVotes, false);
                    else if (typeof object.totalVotes === "string")
                        message.totalVotes = $parseInt(object.totalVotes, 10);
                    else if (typeof object.totalVotes === "number")
                        message.totalVotes = object.totalVotes;
                    else if (typeof object.totalVotes === "object")
                        message.totalVotes = new $util.LongBits(object.totalVotes.low >>> 0, object.totalVotes.high >>> 0).toNumber();
            if (object.roomId != null)
                if (typeof object.roomId !== "string" || object.roomId.length)
                    message.roomId = $String(object.roomId);
            if (object.bossId != null)
                if (typeof object.bossId !== "string" || object.bossId.length)
                    message.bossId = $String(object.bossId);
            if (object.bossVersion != null)
                if (typeof object.bossVersion === "object" ? object.bossVersion.low || object.bossVersion.high : $Number(object.bossVersion) !== 0)
                    if ($util.Long)
                        message.bossVersion = $util.Long.fromValue(object.bossVersion, false);
                    else if (typeof object.bossVersion === "string")
                        message.bossVersion = $parseInt(object.bossVersion, 10);
                    else if (typeof object.bossVersion === "number")
                        message.bossVersion = object.bossVersion;
                    else if (typeof object.bossVersion === "object")
                        message.bossVersion = new $util.LongBits(object.bossVersion.low >>> 0, object.bossVersion.high >>> 0).toNumber();
            if (object.runtime != null) {
                if (!$util.isObject(object.runtime))
                    throw $TypeError(".realtime.BossDeltaV2.runtime: object expected");
                message.runtime = $root.realtime.BossRuntimeV2.fromObject(object.runtime, _depth + 1);
            }
            if (object.baseVersion != null)
                if (typeof object.baseVersion === "object" ? object.baseVersion.low || object.baseVersion.high : $Number(object.baseVersion) !== 0)
                    if ($util.Long)
                        message.baseVersion = $util.Long.fromValue(object.baseVersion, false);
                    else if (typeof object.baseVersion === "string")
                        message.baseVersion = $parseInt(object.baseVersion, 10);
                    else if (typeof object.baseVersion === "number")
                        message.baseVersion = object.baseVersion;
                    else if (typeof object.baseVersion === "object")
                        message.baseVersion = new $util.LongBits(object.baseVersion.low >>> 0, object.baseVersion.high >>> 0).toNumber();
            if (object.full != null)
                if (object.full)
                    message.full = $Boolean(object.full);
            if (object.epoch != null)
                if (typeof object.epoch === "object" ? object.epoch.low || object.epoch.high : $Number(object.epoch) !== 0)
                    if ($util.Long)
                        message.epoch = $util.Long.fromValue(object.epoch, false);
                    else if (typeof object.epoch === "string")
                        message.epoch = $parseInt(object.epoch, 10);
                    else if (typeof object.epoch === "number")
                        message.epoch = object.epoch;
                    else if (typeof object.epoch === "object")
                        message.epoch = new $util.LongBits(object.epoch.low >>> 0, object.epoch.high >>> 0).toNumber();
            return message;
        };

        /**
         * Creates a plain object from a BossDeltaV2 message. Also converts values to other types if specified.
         * @function toObject
         * @memberof realtime.BossDeltaV2
         * @static
         * @param {realtime.BossDeltaV2} message BossDeltaV2
         * @param {$protobuf.IConversionOptions} [options] Conversion options
         * @returns {Object.<string,*>} Plain object
         */
        BossDeltaV2.toObject = function (message, options, _depth) {
            if (!options)
                options = {};
            if (_depth === $undefined)
                _depth = 0;
            if (_depth > $util.recursionLimit)
                throw $Error("max depth exceeded");
            let object = {};
            if (options.defaults) {
                if ($util.Long) {
                    let long = new $util.Long(0, 0, false);
                    object.totalVotes = options.longs === $String ? long.toString() : options.longs === $Number ? long.toNumber() : typeof $BigInt !== "undefined" && options.longs === $BigInt ? long.toBigInt() : long;
                } else
                    object.totalVotes = options.longs === $String ? "0" : typeof $BigInt !== "undefined" && options.longs === $BigInt ? $BigInt("0") : 0;
                object.roomId = "";
                object.bossId = "";
                if ($util.Long) {
                    let long = new $util.Long(0, 0, false);
                    object.bossVersion = options.longs === $String ? long.toString() : options.longs === $Number ? long.toNumber() : typeof $BigInt !== "undefined" && options.longs === $BigInt ? long.toBigInt() : long;
                } else
                    object.bossVersion = options.longs === $String ? "0" : typeof $BigInt !== "undefined" && options.longs === $BigInt ? $BigInt("0") : 0;
                object.runtime = null;
                if ($util.Long) {
                    let long = new $util.Long(0, 0, false);
                    object.baseVersion = options.longs === $String ? long.toString() : options.longs === $Number ? long.toNumber() : typeof $BigInt !== "undefined" && options.longs === $BigInt ? long.toBigInt() : long;
                } else
                    object.baseVersion = options.longs === $String ? "0" : typeof $BigInt !== "undefined" && options.longs === $BigInt ? $BigInt("0") : 0;
                object.full = false;
                if ($util.Long) {
                    let long = new $util.Long(0, 0, false);
                    object.epoch = options.longs === $String ? long.toString() : options.longs === $Number ? long.toNumber() : typeof $BigInt !== "undefined" && options.longs === $BigInt ? long.toBigInt() : long;
                } else
                    object.epoch = options.longs === $String ? "0" : typeof $BigInt !== "undefined" && options.longs === $BigInt ? $BigInt("0") : 0;
            }
            if (message.totalVotes != null && $Object.hasOwnProperty.call(message, "totalVotes"))
                if (typeof $BigInt !== "undefined" && options.longs === $BigInt)
                    object.totalVotes = typeof message.totalVotes === "number" ? $BigInt(message.totalVotes) : $util.Long.fromBits(message.totalVotes.low >>> 0, message.totalVotes.high >>> 0, false).toBigInt();
                else if (typeof message.totalVotes === "number")
                    object.totalVotes = options.longs === $String ? $String(message.totalVotes) : message.totalVotes;
                else
                    object.totalVotes = options.longs === $String ? $util.Long.prototype.toString.call(message.totalVotes) : options.longs === $Number ? new $util.LongBits(message.totalVotes.low >>> 0, message.totalVotes.high >>> 0).toNumber() : message.totalVotes;
            if (message.roomId != null && $Object.hasOwnProperty.call(message, "roomId"))
                object.roomId = message.roomId;
            if (message.bossId != null && $Object.hasOwnProperty.call(message, "bossId"))
                object.bossId = message.bossId;
            if (message.bossVersion != null && $Object.hasOwnProperty.call(message, "bossVersion"))
                if (typeof $BigInt !== "undefined" && options.longs === $BigInt)
                    object.bossVersion = typeof message.bossVersion === "number" ? $BigInt(message.bossVersion) : $util.Long.fromBits(message.bossVersion.low >>> 0, message.bossVersion.high >>> 0, false).toBigInt();
                else if (typeof message.bossVersion === "number")
                    object.bossVersion = options.longs === $String ? $String(message.bossVersion) : message.bossVersion;
                else
                    object.bossVersion = options.longs === $String ? $util.Long.prototype.toString.call(message.bossVersion) : options.longs === $Number ? new $util.LongBits(message.bossVersion.low >>> 0, message.bossVersion.high >>> 0).toNumber() : message.bossVersion;
            if (message.runtime != null && $Object.hasOwnProperty.call(message, "runtime"))
                object.runtime = $root.realtime.BossRuntimeV2.toObject(message.runtime, options, _depth + 1);
            if (message.baseVersion != null && $Object.hasOwnProperty.call(message, "baseVersion"))
                if (typeof $BigInt !== "undefined" && options.longs === $BigInt)
                    object.baseVersion = typeof message.baseVersion === "number" ? $BigInt(message.baseVersion) : $util.Long.fromBits(message.baseVersion.low >>> 0, message.baseVersion.high >>> 0, false).toBigInt();
                else if (typeof message.baseVersion === "number")
                    object.baseVersion = options.longs === $String ? $String(message.baseVersion) : message.baseVersion;
                else
                    object.baseVersion = options.longs === $String ? $util.Long.prototype.toString.call(message.baseVersion) : options.longs === $Number ? new $util.LongBits(message.baseVersion.low >>> 0, message.baseVersion.high >>> 0).toNumber() : message.baseVersion;
            if (message.full != null && $Object.hasOwnProperty.call(message, "full"))
                object.full = message.full;
            if (message.epoch != null && $Object.hasOwnProperty.call(message, "epoch"))
                if (typeof $BigInt !== "undefined" && options.longs === $BigInt)
                    object.epoch = typeof message.epoch === "number" ? $BigInt(message.epoch) : $util.Long.fromBits(message.epoch.low >>> 0, message.epoch.high >>> 0, false).toBigInt();
                else if (typeof message.epoch === "number")
                    object.epoch = options.longs === $String ? $String(message.epoch) : message.epoch;
                else
                    object.epoch = options.longs === $String ? $util.Long.prototype.toString.call(message.epoch) : options.longs === $Number ? new $util.LongBits(message.epoch.low >>> 0, message.epoch.high >>> 0).toNumber() : message.epoch;
            return object;
        };

        /**
         * Converts this BossDeltaV2 to JSON.
         * @function toJSON
         * @memberof realtime.BossDeltaV2
         * @instance
         * @returns {Object.<string,*>} JSON object
         */
        BossDeltaV2.prototype.toJSON = function() {
            return BossDeltaV2.toObject(this, $protobuf.util.toJSONOptions);
        };

        /**
         * Gets the type url for BossDeltaV2
         * @function getTypeUrl
         * @memberof realtime.BossDeltaV2
         * @static
         * @param {string} [prefix] Custom type url prefix, defaults to `"type.googleapis.com"`
         * @returns {string} The type url
         */
        BossDeltaV2.getTypeUrl = function(prefix) {
            if (prefix === $undefined)
                prefix = "type.googleapis.com";
            return prefix + "/realtime.BossDeltaV2";
        };

        return BossDeltaV2;
    })();

    realtime.RoomInfo = (function() {

        /**
         * Properties of a RoomInfo.
         * @typedef {Object} realtime.RoomInfo.$Properties
         * @property {string|null} [id] RoomInfo id
         * @property {string|null} [displayName] RoomInfo displayName
         * @property {boolean|null} [current] RoomInfo current
         * @property {boolean|null} [joinable] RoomInfo joinable
         * @property {number|null} [onlineCount] RoomInfo onlineCount
         * @property {boolean|null} [cycleEnabled] RoomInfo cycleEnabled
         * @property {string|null} [queueId] RoomInfo queueId
         * @property {string|null} [currentBossId] RoomInfo currentBossId
         * @property {string|null} [currentBossName] RoomInfo currentBossName
         * @property {string|null} [currentBossStatus] RoomInfo currentBossStatus
         * @property {number|Long|null} [currentBossHp] RoomInfo currentBossHp
         * @property {number|Long|null} [currentBossMaxHp] RoomInfo currentBossMaxHp
         * @property {number|Long|null} [currentBossAvgHp] RoomInfo currentBossAvgHp
         * @property {number|Long|null} [cooldownRemainingSeconds] RoomInfo cooldownRemainingSeconds
         * @property {Array.<Uint8Array>} [$unknowns] Unknown fields preserved while decoding when enabled
         */

        /**
         * Properties of a RoomInfo.
         * @memberof realtime
         * @interface IRoomInfo
         * @augments realtime.RoomInfo.$Properties
         * @deprecated Use realtime.RoomInfo.$Properties instead.
         */

        /**
         * Shape of a RoomInfo.
         * @typedef {realtime.RoomInfo.$Properties} realtime.RoomInfo.$Shape
         */

        /**
         * Constructs a new RoomInfo.
         * @memberof realtime
         * @classdesc Represents a RoomInfo.
         * @constructor
         * @param {realtime.RoomInfo.$Properties=} [properties] Properties to set
         * @property {Array.<Uint8Array>} [$unknowns] Unknown fields preserved while decoding when enabled
         */
        const RoomInfo = function (properties) {
            if (properties)
                for (let keys = $Object.keys(properties), i = 0; i < keys.length; ++i)
                    if (properties[keys[i]] != null && keys[i] !== "__proto__")
                        this[keys[i]] = properties[keys[i]];
        };

        /**
         * RoomInfo id.
         * @member {string} id
         * @memberof realtime.RoomInfo
         * @instance
         */
        RoomInfo.prototype.id = "";

        /**
         * RoomInfo displayName.
         * @member {string} displayName
         * @memberof realtime.RoomInfo
         * @instance
         */
        RoomInfo.prototype.displayName = "";

        /**
         * RoomInfo current.
         * @member {boolean} current
         * @memberof realtime.RoomInfo
         * @instance
         */
        RoomInfo.prototype.current = false;

        /**
         * RoomInfo joinable.
         * @member {boolean} joinable
         * @memberof realtime.RoomInfo
         * @instance
         */
        RoomInfo.prototype.joinable = false;

        /**
         * RoomInfo onlineCount.
         * @member {number} onlineCount
         * @memberof realtime.RoomInfo
         * @instance
         */
        RoomInfo.prototype.onlineCount = 0;

        /**
         * RoomInfo cycleEnabled.
         * @member {boolean} cycleEnabled
         * @memberof realtime.RoomInfo
         * @instance
         */
        RoomInfo.prototype.cycleEnabled = false;

        /**
         * RoomInfo queueId.
         * @member {string} queueId
         * @memberof realtime.RoomInfo
         * @instance
         */
        RoomInfo.prototype.queueId = "";

        /**
         * RoomInfo currentBossId.
         * @member {string} currentBossId
         * @memberof realtime.RoomInfo
         * @instance
         */
        RoomInfo.prototype.currentBossId = "";

        /**
         * RoomInfo currentBossName.
         * @member {string} currentBossName
         * @memberof realtime.RoomInfo
         * @instance
         */
        RoomInfo.prototype.currentBossName = "";

        /**
         * RoomInfo currentBossStatus.
         * @member {string} currentBossStatus
         * @memberof realtime.RoomInfo
         * @instance
         */
        RoomInfo.prototype.currentBossStatus = "";

        /**
         * RoomInfo currentBossHp.
         * @member {number|Long} currentBossHp
         * @memberof realtime.RoomInfo
         * @instance
         */
        RoomInfo.prototype.currentBossHp = $util.Long ? $util.Long.fromBits(0,0,false) : 0;

        /**
         * RoomInfo currentBossMaxHp.
         * @member {number|Long} currentBossMaxHp
         * @memberof realtime.RoomInfo
         * @instance
         */
        RoomInfo.prototype.currentBossMaxHp = $util.Long ? $util.Long.fromBits(0,0,false) : 0;

        /**
         * RoomInfo currentBossAvgHp.
         * @member {number|Long} currentBossAvgHp
         * @memberof realtime.RoomInfo
         * @instance
         */
        RoomInfo.prototype.currentBossAvgHp = $util.Long ? $util.Long.fromBits(0,0,false) : 0;

        /**
         * RoomInfo cooldownRemainingSeconds.
         * @member {number|Long} cooldownRemainingSeconds
         * @memberof realtime.RoomInfo
         * @instance
         */
        RoomInfo.prototype.cooldownRemainingSeconds = $util.Long ? $util.Long.fromBits(0,0,false) : 0;

        /**
         * Creates a new RoomInfo instance using the specified properties.
         * @function create
         * @memberof realtime.RoomInfo
         * @static
         * @param {realtime.RoomInfo.$Properties=} [properties] Properties to set
         * @returns {realtime.RoomInfo} RoomInfo instance
         * @type {{
         *   (properties: realtime.RoomInfo.$Shape): realtime.RoomInfo & realtime.RoomInfo.$Shape;
         *   (properties?: realtime.RoomInfo.$Properties): realtime.RoomInfo;
         * }}
         */
        RoomInfo.create = function(properties) {
            return new RoomInfo(properties);
        };

        /**
         * Encodes the specified RoomInfo message. Does not implicitly {@link realtime.RoomInfo.verify|verify} messages.
         * @function encode
         * @memberof realtime.RoomInfo
         * @static
         * @param {realtime.RoomInfo.$Properties} message RoomInfo message or plain object to encode
         * @param {$protobuf.Writer} [writer] Writer to encode to
         * @returns {$protobuf.Writer} Writer
         */
        RoomInfo.encode = function (message, writer, _depth) {
            if (!writer)
                writer = $Writer.create();
            if (_depth === $undefined)
                _depth = 0;
            if (_depth > $util.recursionLimit)
                throw $Error("max depth exceeded");
            if (message.id != null && $Object.hasOwnProperty.call(message, "id") && message.id !== "")
                writer.uint32(/* id 1, wireType 2 =*/10).string(message.id);
            if (message.displayName != null && $Object.hasOwnProperty.call(message, "displayName") && message.displayName !== "")
                writer.uint32(/* id 2, wireType 2 =*/18).string(message.displayName);
            if (message.current != null && $Object.hasOwnProperty.call(message, "current") && message.current !== false)
                writer.uint32(/* id 3, wireType 0 =*/24).bool(message.current);
            if (message.joinable != null && $Object.hasOwnProperty.call(message, "joinable") && message.joinable !== false)
                writer.uint32(/* id 4, wireType 0 =*/32).bool(message.joinable);
            if (message.onlineCount != null && $Object.hasOwnProperty.call(message, "onlineCount") && message.onlineCount !== 0)
                writer.uint32(/* id 5, wireType 0 =*/40).int32(message.onlineCount);
            if (message.cycleEnabled != null && $Object.hasOwnProperty.call(message, "cycleEnabled") && message.cycleEnabled !== false)
                writer.uint32(/* id 6, wireType 0 =*/48).bool(message.cycleEnabled);
            if (message.queueId != null && $Object.hasOwnProperty.call(message, "queueId") && message.queueId !== "")
                writer.uint32(/* id 7, wireType 2 =*/58).string(message.queueId);
            if (message.currentBossId != null && $Object.hasOwnProperty.call(message, "currentBossId") && message.currentBossId !== "")
                writer.uint32(/* id 8, wireType 2 =*/66).string(message.currentBossId);
            if (message.currentBossName != null && $Object.hasOwnProperty.call(message, "currentBossName") && message.currentBossName !== "")
                writer.uint32(/* id 9, wireType 2 =*/74).string(message.currentBossName);
            if (message.currentBossStatus != null && $Object.hasOwnProperty.call(message, "currentBossStatus") && message.currentBossStatus !== "")
                writer.uint32(/* id 10, wireType 2 =*/82).string(message.currentBossStatus);
            if (message.currentBossHp != null && $Object.hasOwnProperty.call(message, "currentBossHp") && (typeof message.currentBossHp === "object" ? message.currentBossHp.low || message.currentBossHp.high : message.currentBossHp !== 0))
                writer.uint32(/* id 11, wireType 0 =*/88).int64(message.currentBossHp);
            if (message.currentBossMaxHp != null && $Object.hasOwnProperty.call(message, "currentBossMaxHp") && (typeof message.currentBossMaxHp === "object" ? message.currentBossMaxHp.low || message.currentBossMaxHp.high : message.currentBossMaxHp !== 0))
                writer.uint32(/* id 12, wireType 0 =*/96).int64(message.currentBossMaxHp);
            if (message.currentBossAvgHp != null && $Object.hasOwnProperty.call(message, "currentBossAvgHp") && (typeof message.currentBossAvgHp === "object" ? message.currentBossAvgHp.low || message.currentBossAvgHp.high : message.currentBossAvgHp !== 0))
                writer.uint32(/* id 13, wireType 0 =*/104).int64(message.currentBossAvgHp);
            if (message.cooldownRemainingSeconds != null && $Object.hasOwnProperty.call(message, "cooldownRemainingSeconds") && (typeof message.cooldownRemainingSeconds === "object" ? message.cooldownRemainingSeconds.low || message.cooldownRemainingSeconds.high : message.cooldownRemainingSeconds !== 0))
                writer.uint32(/* id 14, wireType 0 =*/112).int64(message.cooldownRemainingSeconds);
            if (message.$unknowns != null && $Object.hasOwnProperty.call(message, "$unknowns"))
                for (let i = 0; i < message.$unknowns.length; ++i)
                    writer.raw(message.$unknowns[i]);
            return writer;
        };

        /**
         * Encodes the specified RoomInfo message, length delimited. Does not implicitly {@link realtime.RoomInfo.verify|verify} messages.
         * @function encodeDelimited
         * @memberof realtime.RoomInfo
         * @static
         * @param {realtime.RoomInfo.$Properties} message RoomInfo message or plain object to encode
         * @param {$protobuf.Writer} [writer] Writer to encode to
         * @returns {$protobuf.Writer} Writer
         */
        RoomInfo.encodeDelimited = function(message, writer) {
            return this.encode(message, (writer || $Writer.create()).fork()).ldelim();
        };

        /**
         * Decodes a RoomInfo message from the specified reader or buffer.
         * @function decode
         * @memberof realtime.RoomInfo
         * @static
         * @param {$protobuf.Reader|Uint8Array} reader Reader or buffer to decode from
         * @param {number} [length] Message length if known beforehand
         * @returns {realtime.RoomInfo & realtime.RoomInfo.$Shape} RoomInfo
         * @throws {Error} If the payload is not a reader or valid buffer
         * @throws {$protobuf.util.ProtocolError} If required fields are missing
         */
        RoomInfo.decode = function (reader, length, _end, _depth, _target) {
            if (!(reader instanceof $Reader))
                reader = $Reader.create(reader);
            if (_depth === $undefined)
                _depth = 0;
            if (_depth > $Reader.recursionLimit)
                throw $Error("max depth exceeded");
            let end, message, value;
            if (length === $undefined)
                end = reader.len;
            else {
                end = reader.pos + length;
                if (end > reader.len)
                    throw $RangeError("index out of range");
                length = reader.len;
                reader.len = end;
            }
            message = _target || new $root.realtime.RoomInfo();
            while (reader.pos < end) {
                let start = reader.pos;
                let tag = reader.tag();
                if (tag === _end) {
                    _end = $undefined;
                    break;
                }
                let wireType = tag & 7;
                switch (tag >>>= 3) {
                case 1: {
                        if (wireType !== 2)
                            break;
                        if ((value = reader.stringVerify()).length)
                            message.id = value;
                        else
                            delete message.id;
                        continue;
                    }
                case 2: {
                        if (wireType !== 2)
                            break;
                        if ((value = reader.stringVerify()).length)
                            message.displayName = value;
                        else
                            delete message.displayName;
                        continue;
                    }
                case 3: {
                        if (wireType !== 0)
                            break;
                        if (value = reader.bool())
                            message.current = value;
                        else
                            delete message.current;
                        continue;
                    }
                case 4: {
                        if (wireType !== 0)
                            break;
                        if (value = reader.bool())
                            message.joinable = value;
                        else
                            delete message.joinable;
                        continue;
                    }
                case 5: {
                        if (wireType !== 0)
                            break;
                        if (value = reader.int32())
                            message.onlineCount = value;
                        else
                            delete message.onlineCount;
                        continue;
                    }
                case 6: {
                        if (wireType !== 0)
                            break;
                        if (value = reader.bool())
                            message.cycleEnabled = value;
                        else
                            delete message.cycleEnabled;
                        continue;
                    }
                case 7: {
                        if (wireType !== 2)
                            break;
                        if ((value = reader.stringVerify()).length)
                            message.queueId = value;
                        else
                            delete message.queueId;
                        continue;
                    }
                case 8: {
                        if (wireType !== 2)
                            break;
                        if ((value = reader.stringVerify()).length)
                            message.currentBossId = value;
                        else
                            delete message.currentBossId;
                        continue;
                    }
                case 9: {
                        if (wireType !== 2)
                            break;
                        if ((value = reader.stringVerify()).length)
                            message.currentBossName = value;
                        else
                            delete message.currentBossName;
                        continue;
                    }
                case 10: {
                        if (wireType !== 2)
                            break;
                        if ((value = reader.stringVerify()).length)
                            message.currentBossStatus = value;
                        else
                            delete message.currentBossStatus;
                        continue;
                    }
                case 11: {
                        if (wireType !== 0)
                            break;
                        if (typeof (value = reader.int64()) === "object" ? value.low || value.high : value !== 0)
                            message.currentBossHp = value;
                        else
                            delete message.currentBossHp;
                        continue;
                    }
                case 12: {
                        if (wireType !== 0)
                            break;
                        if (typeof (value = reader.int64()) === "object" ? value.low || value.high : value !== 0)
                            message.currentBossMaxHp = value;
                        else
                            delete message.currentBossMaxHp;
                        continue;
                    }
                case 13: {
                        if (wireType !== 0)
                            break;
                        if (typeof (value = reader.int64()) === "object" ? value.low || value.high : value !== 0)
                            message.currentBossAvgHp = value;
                        else
                            delete message.currentBossAvgHp;
                        continue;
                    }
                case 14: {
                        if (wireType !== 0)
                            break;
                        if (typeof (value = reader.int64()) === "object" ? value.low || value.high : value !== 0)
                            message.cooldownRemainingSeconds = value;
                        else
                            delete message.cooldownRemainingSeconds;
                        continue;
                    }
                }
                reader.skipType(wireType, _depth, tag);
                if (!reader.discardUnknown) {
                    $util.makeProp(message, "$unknowns", false);
                    (message.$unknowns || (message.$unknowns = [])).push(reader.raw(start, reader.pos));
                }
            }
            if (length !== $undefined) {
                if (reader.pos !== end)
                    throw $RangeError("index out of range");
                reader.len = length;
            }
            if (_end !== $undefined)
                throw $Error("missing end group");
            return message;
        };

        /**
         * Decodes a RoomInfo message from the specified reader or buffer, length delimited.
         * @function decodeDelimited
         * @memberof realtime.RoomInfo
         * @static
         * @param {$protobuf.Reader|Uint8Array} reader Reader or buffer to decode from
         * @returns {realtime.RoomInfo & realtime.RoomInfo.$Shape} RoomInfo
         * @throws {Error} If the payload is not a reader or valid buffer
         * @throws {$protobuf.util.ProtocolError} If required fields are missing
         */
        RoomInfo.decodeDelimited = function(reader) {
            if (!(reader instanceof $Reader))
                reader = new $Reader(reader);
            return this.decode(reader, reader.size());
        };

        /**
         * Verifies a RoomInfo message.
         * @function verify
         * @memberof realtime.RoomInfo
         * @static
         * @param {Object.<string,*>} message Plain object to verify
         * @returns {string|null} `null` if valid, otherwise the reason why it is not
         */
        RoomInfo.verify = function (message, _depth) {
            if (typeof message !== "object" || message === null)
                return "object expected";
            if (_depth === $undefined)
                _depth = 0;
            if (_depth > $util.recursionLimit)
                return "max depth exceeded";
            if (message.id != null && $Object.hasOwnProperty.call(message, "id"))
                if (!$util.isString(message.id))
                    return "id: string expected";
            if (message.displayName != null && $Object.hasOwnProperty.call(message, "displayName"))
                if (!$util.isString(message.displayName))
                    return "displayName: string expected";
            if (message.current != null && $Object.hasOwnProperty.call(message, "current"))
                if (typeof message.current !== "boolean")
                    return "current: boolean expected";
            if (message.joinable != null && $Object.hasOwnProperty.call(message, "joinable"))
                if (typeof message.joinable !== "boolean")
                    return "joinable: boolean expected";
            if (message.onlineCount != null && $Object.hasOwnProperty.call(message, "onlineCount"))
                if (!$util.isInteger(message.onlineCount))
                    return "onlineCount: integer expected";
            if (message.cycleEnabled != null && $Object.hasOwnProperty.call(message, "cycleEnabled"))
                if (typeof message.cycleEnabled !== "boolean")
                    return "cycleEnabled: boolean expected";
            if (message.queueId != null && $Object.hasOwnProperty.call(message, "queueId"))
                if (!$util.isString(message.queueId))
                    return "queueId: string expected";
            if (message.currentBossId != null && $Object.hasOwnProperty.call(message, "currentBossId"))
                if (!$util.isString(message.currentBossId))
                    return "currentBossId: string expected";
            if (message.currentBossName != null && $Object.hasOwnProperty.call(message, "currentBossName"))
                if (!$util.isString(message.currentBossName))
                    return "currentBossName: string expected";
            if (message.currentBossStatus != null && $Object.hasOwnProperty.call(message, "currentBossStatus"))
                if (!$util.isString(message.currentBossStatus))
                    return "currentBossStatus: string expected";
            if (message.currentBossHp != null && $Object.hasOwnProperty.call(message, "currentBossHp"))
                if (!$util.isInteger(message.currentBossHp) && !(message.currentBossHp && $util.isInteger(message.currentBossHp.low) && $util.isInteger(message.currentBossHp.high)))
                    return "currentBossHp: integer|Long expected";
            if (message.currentBossMaxHp != null && $Object.hasOwnProperty.call(message, "currentBossMaxHp"))
                if (!$util.isInteger(message.currentBossMaxHp) && !(message.currentBossMaxHp && $util.isInteger(message.currentBossMaxHp.low) && $util.isInteger(message.currentBossMaxHp.high)))
                    return "currentBossMaxHp: integer|Long expected";
            if (message.currentBossAvgHp != null && $Object.hasOwnProperty.call(message, "currentBossAvgHp"))
                if (!$util.isInteger(message.currentBossAvgHp) && !(message.currentBossAvgHp && $util.isInteger(message.currentBossAvgHp.low) && $util.isInteger(message.currentBossAvgHp.high)))
                    return "currentBossAvgHp: integer|Long expected";
            if (message.cooldownRemainingSeconds != null && $Object.hasOwnProperty.call(message, "cooldownRemainingSeconds"))
                if (!$util.isInteger(message.cooldownRemainingSeconds) && !(message.cooldownRemainingSeconds && $util.isInteger(message.cooldownRemainingSeconds.low) && $util.isInteger(message.cooldownRemainingSeconds.high)))
                    return "cooldownRemainingSeconds: integer|Long expected";
            return null;
        };

        /**
         * Creates a RoomInfo message from a plain object. Also converts values to their respective internal types.
         * @function fromObject
         * @memberof realtime.RoomInfo
         * @static
         * @param {Object.<string,*>} object Plain object
         * @returns {realtime.RoomInfo} RoomInfo
         */
        RoomInfo.fromObject = function (object, _depth) {
            if (object instanceof $root.realtime.RoomInfo)
                return object;
            if (!$util.isObject(object))
                throw $TypeError(".realtime.RoomInfo: object expected");
            if (_depth === $undefined)
                _depth = 0;
            if (_depth > $util.recursionLimit)
                throw $Error("max depth exceeded");
            let message = new $root.realtime.RoomInfo();
            if (object.id != null)
                if (typeof object.id !== "string" || object.id.length)
                    message.id = $String(object.id);
            if (object.displayName != null)
                if (typeof object.displayName !== "string" || object.displayName.length)
                    message.displayName = $String(object.displayName);
            if (object.current != null)
                if (object.current)
                    message.current = $Boolean(object.current);
            if (object.joinable != null)
                if (object.joinable)
                    message.joinable = $Boolean(object.joinable);
            if (object.onlineCount != null)
                if ($Number(object.onlineCount) !== 0)
                    message.onlineCount = object.onlineCount | 0;
            if (object.cycleEnabled != null)
                if (object.cycleEnabled)
                    message.cycleEnabled = $Boolean(object.cycleEnabled);
            if (object.queueId != null)
                if (typeof object.queueId !== "string" || object.queueId.length)
                    message.queueId = $String(object.queueId);
            if (object.currentBossId != null)
                if (typeof object.currentBossId !== "string" || object.currentBossId.length)
                    message.currentBossId = $String(object.currentBossId);
            if (object.currentBossName != null)
                if (typeof object.currentBossName !== "string" || object.currentBossName.length)
                    message.currentBossName = $String(object.currentBossName);
            if (object.currentBossStatus != null)
                if (typeof object.currentBossStatus !== "string" || object.currentBossStatus.length)
                    message.currentBossStatus = $String(object.currentBossStatus);
            if (object.currentBossHp != null)
                if (typeof object.currentBossHp === "object" ? object.currentBossHp.low || object.currentBossHp.high : $Number(object.currentBossHp) !== 0)
                    if ($util.Long)
                        message.currentBossHp = $util.Long.fromValue(object.currentBossHp, false);
                    else if (typeof object.currentBossHp === "string")
                        message.currentBossHp = $parseInt(object.currentBossHp, 10);
                    else if (typeof object.currentBossHp === "number")
                        message.currentBossHp = object.currentBossHp;
                    else if (typeof object.currentBossHp === "object")
                        message.currentBossHp = new $util.LongBits(object.currentBossHp.low >>> 0, object.currentBossHp.high >>> 0).toNumber();
            if (object.currentBossMaxHp != null)
                if (typeof object.currentBossMaxHp === "object" ? object.currentBossMaxHp.low || object.currentBossMaxHp.high : $Number(object.currentBossMaxHp) !== 0)
                    if ($util.Long)
                        message.currentBossMaxHp = $util.Long.fromValue(object.currentBossMaxHp, false);
                    else if (typeof object.currentBossMaxHp === "string")
                        message.currentBossMaxHp = $parseInt(object.currentBossMaxHp, 10);
                    else if (typeof object.currentBossMaxHp === "number")
                        message.currentBossMaxHp = object.currentBossMaxHp;
                    else if (typeof object.currentBossMaxHp === "object")
                        message.currentBossMaxHp = new $util.LongBits(object.currentBossMaxHp.low >>> 0, object.currentBossMaxHp.high >>> 0).toNumber();
            if (object.currentBossAvgHp != null)
                if (typeof object.currentBossAvgHp === "object" ? object.currentBossAvgHp.low || object.currentBossAvgHp.high : $Number(object.currentBossAvgHp) !== 0)
                    if ($util.Long)
                        message.currentBossAvgHp = $util.Long.fromValue(object.currentBossAvgHp, false);
                    else if (typeof object.currentBossAvgHp === "string")
                        message.currentBossAvgHp = $parseInt(object.currentBossAvgHp, 10);
                    else if (typeof object.currentBossAvgHp === "number")
                        message.currentBossAvgHp = object.currentBossAvgHp;
                    else if (typeof object.currentBossAvgHp === "object")
                        message.currentBossAvgHp = new $util.LongBits(object.currentBossAvgHp.low >>> 0, object.currentBossAvgHp.high >>> 0).toNumber();
            if (object.cooldownRemainingSeconds != null)
                if (typeof object.cooldownRemainingSeconds === "object" ? object.cooldownRemainingSeconds.low || object.cooldownRemainingSeconds.high : $Number(object.cooldownRemainingSeconds) !== 0)
                    if ($util.Long)
                        message.cooldownRemainingSeconds = $util.Long.fromValue(object.cooldownRemainingSeconds, false);
                    else if (typeof object.cooldownRemainingSeconds === "string")
                        message.cooldownRemainingSeconds = $parseInt(object.cooldownRemainingSeconds, 10);
                    else if (typeof object.cooldownRemainingSeconds === "number")
                        message.cooldownRemainingSeconds = object.cooldownRemainingSeconds;
                    else if (typeof object.cooldownRemainingSeconds === "object")
                        message.cooldownRemainingSeconds = new $util.LongBits(object.cooldownRemainingSeconds.low >>> 0, object.cooldownRemainingSeconds.high >>> 0).toNumber();
            return message;
        };

        /**
         * Creates a plain object from a RoomInfo message. Also converts values to other types if specified.
         * @function toObject
         * @memberof realtime.RoomInfo
         * @static
         * @param {realtime.RoomInfo} message RoomInfo
         * @param {$protobuf.IConversionOptions} [options] Conversion options
         * @returns {Object.<string,*>} Plain object
         */
        RoomInfo.toObject = function (message, options, _depth) {
            if (!options)
                options = {};
            if (_depth === $undefined)
                _depth = 0;
            if (_depth > $util.recursionLimit)
                throw $Error("max depth exceeded");
            let object = {};
            if (options.defaults) {
                object.id = "";
                object.displayName = "";
                object.current = false;
                object.joinable = false;
                object.onlineCount = 0;
                object.cycleEnabled = false;
                object.queueId = "";
                object.currentBossId = "";
                object.currentBossName = "";
                object.currentBossStatus = "";
                if ($util.Long) {
                    let long = new $util.Long(0, 0, false);
                    object.currentBossHp = options.longs === $String ? long.toString() : options.longs === $Number ? long.toNumber() : typeof $BigInt !== "undefined" && options.longs === $BigInt ? long.toBigInt() : long;
                } else
                    object.currentBossHp = options.longs === $String ? "0" : typeof $BigInt !== "undefined" && options.longs === $BigInt ? $BigInt("0") : 0;
                if ($util.Long) {
                    let long = new $util.Long(0, 0, false);
                    object.currentBossMaxHp = options.longs === $String ? long.toString() : options.longs === $Number ? long.toNumber() : typeof $BigInt !== "undefined" && options.longs === $BigInt ? long.toBigInt() : long;
                } else
                    object.currentBossMaxHp = options.longs === $String ? "0" : typeof $BigInt !== "undefined" && options.longs === $BigInt ? $BigInt("0") : 0;
                if ($util.Long) {
                    let long = new $util.Long(0, 0, false);
                    object.currentBossAvgHp = options.longs === $String ? long.toString() : options.longs === $Number ? long.toNumber() : typeof $BigInt !== "undefined" && options.longs === $BigInt ? long.toBigInt() : long;
                } else
                    object.currentBossAvgHp = options.longs === $String ? "0" : typeof $BigInt !== "undefined" && options.longs === $BigInt ? $BigInt("0") : 0;
                if ($util.Long) {
                    let long = new $util.Long(0, 0, false);
                    object.cooldownRemainingSeconds = options.longs === $String ? long.toString() : options.longs === $Number ? long.toNumber() : typeof $BigInt !== "undefined" && options.longs === $BigInt ? long.toBigInt() : long;
                } else
                    object.cooldownRemainingSeconds = options.longs === $String ? "0" : typeof $BigInt !== "undefined" && options.longs === $BigInt ? $BigInt("0") : 0;
            }
            if (message.id != null && $Object.hasOwnProperty.call(message, "id"))
                object.id = message.id;
            if (message.displayName != null && $Object.hasOwnProperty.call(message, "displayName"))
                object.displayName = message.displayName;
            if (message.current != null && $Object.hasOwnProperty.call(message, "current"))
                object.current = message.current;
            if (message.joinable != null && $Object.hasOwnProperty.call(message, "joinable"))
                object.joinable = message.joinable;
            if (message.onlineCount != null && $Object.hasOwnProperty.call(message, "onlineCount"))
                object.onlineCount = message.onlineCount;
            if (message.cycleEnabled != null && $Object.hasOwnProperty.call(message, "cycleEnabled"))
                object.cycleEnabled = message.cycleEnabled;
            if (message.queueId != null && $Object.hasOwnProperty.call(message, "queueId"))
                object.queueId = message.queueId;
            if (message.currentBossId != null && $Object.hasOwnProperty.call(message, "currentBossId"))
                object.currentBossId = message.currentBossId;
            if (message.currentBossName != null && $Object.hasOwnProperty.call(message, "currentBossName"))
                object.currentBossName = message.currentBossName;
            if (message.currentBossStatus != null && $Object.hasOwnProperty.call(message, "currentBossStatus"))
                object.currentBossStatus = message.currentBossStatus;
            if (message.currentBossHp != null && $Object.hasOwnProperty.call(message, "currentBossHp"))
                if (typeof $BigInt !== "undefined" && options.longs === $BigInt)
                    object.currentBossHp = typeof message.currentBossHp === "number" ? $BigInt(message.currentBossHp) : $util.Long.fromBits(message.currentBossHp.low >>> 0, message.currentBossHp.high >>> 0, false).toBigInt();
                else if (typeof message.currentBossHp === "number")
                    object.currentBossHp = options.longs === $String ? $String(message.currentBossHp) : message.currentBossHp;
                else
                    object.currentBossHp = options.longs === $String ? $util.Long.prototype.toString.call(message.currentBossHp) : options.longs === $Number ? new $util.LongBits(message.currentBossHp.low >>> 0, message.currentBossHp.high >>> 0).toNumber() : message.currentBossHp;
            if (message.currentBossMaxHp != null && $Object.hasOwnProperty.call(message, "currentBossMaxHp"))
                if (typeof $BigInt !== "undefined" && options.longs === $BigInt)
                    object.currentBossMaxHp = typeof message.currentBossMaxHp === "number" ? $BigInt(message.currentBossMaxHp) : $util.Long.fromBits(message.currentBossMaxHp.low >>> 0, message.currentBossMaxHp.high >>> 0, false).toBigInt();
                else if (typeof message.currentBossMaxHp === "number")
                    object.currentBossMaxHp = options.longs === $String ? $String(message.currentBossMaxHp) : message.currentBossMaxHp;
                else
                    object.currentBossMaxHp = options.longs === $String ? $util.Long.prototype.toString.call(message.currentBossMaxHp) : options.longs === $Number ? new $util.LongBits(message.currentBossMaxHp.low >>> 0, message.currentBossMaxHp.high >>> 0).toNumber() : message.currentBossMaxHp;
            if (message.currentBossAvgHp != null && $Object.hasOwnProperty.call(message, "currentBossAvgHp"))
                if (typeof $BigInt !== "undefined" && options.longs === $BigInt)
                    object.currentBossAvgHp = typeof message.currentBossAvgHp === "number" ? $BigInt(message.currentBossAvgHp) : $util.Long.fromBits(message.currentBossAvgHp.low >>> 0, message.currentBossAvgHp.high >>> 0, false).toBigInt();
                else if (typeof message.currentBossAvgHp === "number")
                    object.currentBossAvgHp = options.longs === $String ? $String(message.currentBossAvgHp) : message.currentBossAvgHp;
                else
                    object.currentBossAvgHp = options.longs === $String ? $util.Long.prototype.toString.call(message.currentBossAvgHp) : options.longs === $Number ? new $util.LongBits(message.currentBossAvgHp.low >>> 0, message.currentBossAvgHp.high >>> 0).toNumber() : message.currentBossAvgHp;
            if (message.cooldownRemainingSeconds != null && $Object.hasOwnProperty.call(message, "cooldownRemainingSeconds"))
                if (typeof $BigInt !== "undefined" && options.longs === $BigInt)
                    object.cooldownRemainingSeconds = typeof message.cooldownRemainingSeconds === "number" ? $BigInt(message.cooldownRemainingSeconds) : $util.Long.fromBits(message.cooldownRemainingSeconds.low >>> 0, message.cooldownRemainingSeconds.high >>> 0, false).toBigInt();
                else if (typeof message.cooldownRemainingSeconds === "number")
                    object.cooldownRemainingSeconds = options.longs === $String ? $String(message.cooldownRemainingSeconds) : message.cooldownRemainingSeconds;
                else
                    object.cooldownRemainingSeconds = options.longs === $String ? $util.Long.prototype.toString.call(message.cooldownRemainingSeconds) : options.longs === $Number ? new $util.LongBits(message.cooldownRemainingSeconds.low >>> 0, message.cooldownRemainingSeconds.high >>> 0).toNumber() : message.cooldownRemainingSeconds;
            return object;
        };

        /**
         * Converts this RoomInfo to JSON.
         * @function toJSON
         * @memberof realtime.RoomInfo
         * @instance
         * @returns {Object.<string,*>} JSON object
         */
        RoomInfo.prototype.toJSON = function() {
            return RoomInfo.toObject(this, $protobuf.util.toJSONOptions);
        };

        /**
         * Gets the type url for RoomInfo
         * @function getTypeUrl
         * @memberof realtime.RoomInfo
         * @static
         * @param {string} [prefix] Custom type url prefix, defaults to `"type.googleapis.com"`
         * @returns {string} The type url
         */
        RoomInfo.getTypeUrl = function(prefix) {
            if (prefix === $undefined)
                prefix = "type.googleapis.com";
            return prefix + "/realtime.RoomInfo";
        };

        return RoomInfo;
    })();

    realtime.RoomState = (function() {

        /**
         * Properties of a RoomState.
         * @typedef {Object} realtime.RoomState.$Properties
         * @property {string|null} [currentRoomId] RoomState currentRoomId
         * @property {number|Long|null} [switchCooldownRemainingSeconds] RoomState switchCooldownRemainingSeconds
         * @property {Array.<realtime.RoomInfo.$Properties>|null} [rooms] RoomState rooms
         * @property {Array.<Uint8Array>} [$unknowns] Unknown fields preserved while decoding when enabled
         */

        /**
         * Properties of a RoomState.
         * @memberof realtime
         * @interface IRoomState
         * @augments realtime.RoomState.$Properties
         * @deprecated Use realtime.RoomState.$Properties instead.
         */

        /**
         * Shape of a RoomState.
         * @typedef {realtime.RoomState.$Properties} realtime.RoomState.$Shape
         */

        /**
         * Constructs a new RoomState.
         * @memberof realtime
         * @classdesc Represents a RoomState.
         * @constructor
         * @param {realtime.RoomState.$Properties=} [properties] Properties to set
         * @property {Array.<Uint8Array>} [$unknowns] Unknown fields preserved while decoding when enabled
         */
        const RoomState = function (properties) {
            this.rooms = [];
            if (properties)
                for (let keys = $Object.keys(properties), i = 0; i < keys.length; ++i)
                    if (properties[keys[i]] != null && keys[i] !== "__proto__")
                        this[keys[i]] = properties[keys[i]];
        };

        /**
         * RoomState currentRoomId.
         * @member {string} currentRoomId
         * @memberof realtime.RoomState
         * @instance
         */
        RoomState.prototype.currentRoomId = "";

        /**
         * RoomState switchCooldownRemainingSeconds.
         * @member {number|Long} switchCooldownRemainingSeconds
         * @memberof realtime.RoomState
         * @instance
         */
        RoomState.prototype.switchCooldownRemainingSeconds = $util.Long ? $util.Long.fromBits(0,0,false) : 0;

        /**
         * RoomState rooms.
         * @member {Array.<realtime.RoomInfo.$Properties>} rooms
         * @memberof realtime.RoomState
         * @instance
         */
        RoomState.prototype.rooms = $util.emptyArray;

        /**
         * Creates a new RoomState instance using the specified properties.
         * @function create
         * @memberof realtime.RoomState
         * @static
         * @param {realtime.RoomState.$Properties=} [properties] Properties to set
         * @returns {realtime.RoomState} RoomState instance
         * @type {{
         *   (properties: realtime.RoomState.$Shape): realtime.RoomState & realtime.RoomState.$Shape;
         *   (properties?: realtime.RoomState.$Properties): realtime.RoomState;
         * }}
         */
        RoomState.create = function(properties) {
            return new RoomState(properties);
        };

        /**
         * Encodes the specified RoomState message. Does not implicitly {@link realtime.RoomState.verify|verify} messages.
         * @function encode
         * @memberof realtime.RoomState
         * @static
         * @param {realtime.RoomState.$Properties} message RoomState message or plain object to encode
         * @param {$protobuf.Writer} [writer] Writer to encode to
         * @returns {$protobuf.Writer} Writer
         */
        RoomState.encode = function (message, writer, _depth) {
            if (!writer)
                writer = $Writer.create();
            if (_depth === $undefined)
                _depth = 0;
            if (_depth > $util.recursionLimit)
                throw $Error("max depth exceeded");
            if (message.currentRoomId != null && $Object.hasOwnProperty.call(message, "currentRoomId") && message.currentRoomId !== "")
                writer.uint32(/* id 1, wireType 2 =*/10).string(message.currentRoomId);
            if (message.switchCooldownRemainingSeconds != null && $Object.hasOwnProperty.call(message, "switchCooldownRemainingSeconds") && (typeof message.switchCooldownRemainingSeconds === "object" ? message.switchCooldownRemainingSeconds.low || message.switchCooldownRemainingSeconds.high : message.switchCooldownRemainingSeconds !== 0))
                writer.uint32(/* id 2, wireType 0 =*/16).int64(message.switchCooldownRemainingSeconds);
            if (message.rooms != null && message.rooms.length)
                for (let i = 0; i < message.rooms.length; ++i)
                    $root.realtime.RoomInfo.encode(message.rooms[i], writer.uint32(/* id 3, wireType 2 =*/26).fork(), _depth + 1).ldelim();
            if (message.$unknowns != null && $Object.hasOwnProperty.call(message, "$unknowns"))
                for (let i = 0; i < message.$unknowns.length; ++i)
                    writer.raw(message.$unknowns[i]);
            return writer;
        };

        /**
         * Encodes the specified RoomState message, length delimited. Does not implicitly {@link realtime.RoomState.verify|verify} messages.
         * @function encodeDelimited
         * @memberof realtime.RoomState
         * @static
         * @param {realtime.RoomState.$Properties} message RoomState message or plain object to encode
         * @param {$protobuf.Writer} [writer] Writer to encode to
         * @returns {$protobuf.Writer} Writer
         */
        RoomState.encodeDelimited = function(message, writer) {
            return this.encode(message, (writer || $Writer.create()).fork()).ldelim();
        };

        /**
         * Decodes a RoomState message from the specified reader or buffer.
         * @function decode
         * @memberof realtime.RoomState
         * @static
         * @param {$protobuf.Reader|Uint8Array} reader Reader or buffer to decode from
         * @param {number} [length] Message length if known beforehand
         * @returns {realtime.RoomState & realtime.RoomState.$Shape} RoomState
         * @throws {Error} If the payload is not a reader or valid buffer
         * @throws {$protobuf.util.ProtocolError} If required fields are missing
         */
        RoomState.decode = function (reader, length, _end, _depth, _target) {
            if (!(reader instanceof $Reader))
                reader = $Reader.create(reader);
            if (_depth === $undefined)
                _depth = 0;
            if (_depth > $Reader.recursionLimit)
                throw $Error("max depth exceeded");
            let end, message, value;
            if (length === $undefined)
                end = reader.len;
            else {
                end = reader.pos + length;
                if (end > reader.len)
                    throw $RangeError("index out of range");
                length = reader.len;
                reader.len = end;
            }
            message = _target || new $root.realtime.RoomState();
            while (reader.pos < end) {
                let start = reader.pos;
                let tag = reader.tag();
                if (tag === _end) {
                    _end = $undefined;
                    break;
                }
                let wireType = tag & 7;
                switch (tag >>>= 3) {
                case 1: {
                        if (wireType !== 2)
                            break;
                        if ((value = reader.stringVerify()).length)
                            message.currentRoomId = value;
                        else
                            delete message.currentRoomId;
                        continue;
                    }
                case 2: {
                        if (wireType !== 0)
                            break;
                        if (typeof (value = reader.int64()) === "object" ? value.low || value.high : value !== 0)
                            message.switchCooldownRemainingSeconds = value;
                        else
                            delete message.switchCooldownRemainingSeconds;
                        continue;
                    }
                case 3: {
                        if (wireType !== 2)
                            break;
                        if (!(message.rooms && message.rooms.length))
                            message.rooms = [];
                        message.rooms.push($root.realtime.RoomInfo.decode(reader, reader.size(), $undefined, _depth + 1));
                        continue;
                    }
                }
                reader.skipType(wireType, _depth, tag);
                if (!reader.discardUnknown) {
                    $util.makeProp(message, "$unknowns", false);
                    (message.$unknowns || (message.$unknowns = [])).push(reader.raw(start, reader.pos));
                }
            }
            if (length !== $undefined) {
                if (reader.pos !== end)
                    throw $RangeError("index out of range");
                reader.len = length;
            }
            if (_end !== $undefined)
                throw $Error("missing end group");
            return message;
        };

        /**
         * Decodes a RoomState message from the specified reader or buffer, length delimited.
         * @function decodeDelimited
         * @memberof realtime.RoomState
         * @static
         * @param {$protobuf.Reader|Uint8Array} reader Reader or buffer to decode from
         * @returns {realtime.RoomState & realtime.RoomState.$Shape} RoomState
         * @throws {Error} If the payload is not a reader or valid buffer
         * @throws {$protobuf.util.ProtocolError} If required fields are missing
         */
        RoomState.decodeDelimited = function(reader) {
            if (!(reader instanceof $Reader))
                reader = new $Reader(reader);
            return this.decode(reader, reader.size());
        };

        /**
         * Verifies a RoomState message.
         * @function verify
         * @memberof realtime.RoomState
         * @static
         * @param {Object.<string,*>} message Plain object to verify
         * @returns {string|null} `null` if valid, otherwise the reason why it is not
         */
        RoomState.verify = function (message, _depth) {
            if (typeof message !== "object" || message === null)
                return "object expected";
            if (_depth === $undefined)
                _depth = 0;
            if (_depth > $util.recursionLimit)
                return "max depth exceeded";
            if (message.currentRoomId != null && $Object.hasOwnProperty.call(message, "currentRoomId"))
                if (!$util.isString(message.currentRoomId))
                    return "currentRoomId: string expected";
            if (message.switchCooldownRemainingSeconds != null && $Object.hasOwnProperty.call(message, "switchCooldownRemainingSeconds"))
                if (!$util.isInteger(message.switchCooldownRemainingSeconds) && !(message.switchCooldownRemainingSeconds && $util.isInteger(message.switchCooldownRemainingSeconds.low) && $util.isInteger(message.switchCooldownRemainingSeconds.high)))
                    return "switchCooldownRemainingSeconds: integer|Long expected";
            if (message.rooms != null && $Object.hasOwnProperty.call(message, "rooms")) {
                if (!$Array.isArray(message.rooms))
                    return "rooms: array expected";
                for (let i = 0; i < message.rooms.length; ++i) {
                    let error = $root.realtime.RoomInfo.verify(message.rooms[i], _depth + 1);
                    if (error)
                        return "rooms." + error;
                }
            }
            return null;
        };

        /**
         * Creates a RoomState message from a plain object. Also converts values to their respective internal types.
         * @function fromObject
         * @memberof realtime.RoomState
         * @static
         * @param {Object.<string,*>} object Plain object
         * @returns {realtime.RoomState} RoomState
         */
        RoomState.fromObject = function (object, _depth) {
            if (object instanceof $root.realtime.RoomState)
                return object;
            if (!$util.isObject(object))
                throw $TypeError(".realtime.RoomState: object expected");
            if (_depth === $undefined)
                _depth = 0;
            if (_depth > $util.recursionLimit)
                throw $Error("max depth exceeded");
            let message = new $root.realtime.RoomState();
            if (object.currentRoomId != null)
                if (typeof object.currentRoomId !== "string" || object.currentRoomId.length)
                    message.currentRoomId = $String(object.currentRoomId);
            if (object.switchCooldownRemainingSeconds != null)
                if (typeof object.switchCooldownRemainingSeconds === "object" ? object.switchCooldownRemainingSeconds.low || object.switchCooldownRemainingSeconds.high : $Number(object.switchCooldownRemainingSeconds) !== 0)
                    if ($util.Long)
                        message.switchCooldownRemainingSeconds = $util.Long.fromValue(object.switchCooldownRemainingSeconds, false);
                    else if (typeof object.switchCooldownRemainingSeconds === "string")
                        message.switchCooldownRemainingSeconds = $parseInt(object.switchCooldownRemainingSeconds, 10);
                    else if (typeof object.switchCooldownRemainingSeconds === "number")
                        message.switchCooldownRemainingSeconds = object.switchCooldownRemainingSeconds;
                    else if (typeof object.switchCooldownRemainingSeconds === "object")
                        message.switchCooldownRemainingSeconds = new $util.LongBits(object.switchCooldownRemainingSeconds.low >>> 0, object.switchCooldownRemainingSeconds.high >>> 0).toNumber();
            if (object.rooms) {
                if (!$Array.isArray(object.rooms))
                    throw $TypeError(".realtime.RoomState.rooms: array expected");
                message.rooms = $Array(object.rooms.length);
                for (let i = 0; i < object.rooms.length; ++i) {
                    if (!$util.isObject(object.rooms[i]))
                        throw $TypeError(".realtime.RoomState.rooms: object expected");
                    message.rooms[i] = $root.realtime.RoomInfo.fromObject(object.rooms[i], _depth + 1);
                }
            }
            return message;
        };

        /**
         * Creates a plain object from a RoomState message. Also converts values to other types if specified.
         * @function toObject
         * @memberof realtime.RoomState
         * @static
         * @param {realtime.RoomState} message RoomState
         * @param {$protobuf.IConversionOptions} [options] Conversion options
         * @returns {Object.<string,*>} Plain object
         */
        RoomState.toObject = function (message, options, _depth) {
            if (!options)
                options = {};
            if (_depth === $undefined)
                _depth = 0;
            if (_depth > $util.recursionLimit)
                throw $Error("max depth exceeded");
            let object = {};
            if (options.arrays || options.defaults)
                object.rooms = [];
            if (options.defaults) {
                object.currentRoomId = "";
                if ($util.Long) {
                    let long = new $util.Long(0, 0, false);
                    object.switchCooldownRemainingSeconds = options.longs === $String ? long.toString() : options.longs === $Number ? long.toNumber() : typeof $BigInt !== "undefined" && options.longs === $BigInt ? long.toBigInt() : long;
                } else
                    object.switchCooldownRemainingSeconds = options.longs === $String ? "0" : typeof $BigInt !== "undefined" && options.longs === $BigInt ? $BigInt("0") : 0;
            }
            if (message.currentRoomId != null && $Object.hasOwnProperty.call(message, "currentRoomId"))
                object.currentRoomId = message.currentRoomId;
            if (message.switchCooldownRemainingSeconds != null && $Object.hasOwnProperty.call(message, "switchCooldownRemainingSeconds"))
                if (typeof $BigInt !== "undefined" && options.longs === $BigInt)
                    object.switchCooldownRemainingSeconds = typeof message.switchCooldownRemainingSeconds === "number" ? $BigInt(message.switchCooldownRemainingSeconds) : $util.Long.fromBits(message.switchCooldownRemainingSeconds.low >>> 0, message.switchCooldownRemainingSeconds.high >>> 0, false).toBigInt();
                else if (typeof message.switchCooldownRemainingSeconds === "number")
                    object.switchCooldownRemainingSeconds = options.longs === $String ? $String(message.switchCooldownRemainingSeconds) : message.switchCooldownRemainingSeconds;
                else
                    object.switchCooldownRemainingSeconds = options.longs === $String ? $util.Long.prototype.toString.call(message.switchCooldownRemainingSeconds) : options.longs === $Number ? new $util.LongBits(message.switchCooldownRemainingSeconds.low >>> 0, message.switchCooldownRemainingSeconds.high >>> 0).toNumber() : message.switchCooldownRemainingSeconds;
            if (message.rooms && message.rooms.length) {
                object.rooms = $Array(message.rooms.length);
                for (let j = 0; j < message.rooms.length; ++j)
                    object.rooms[j] = $root.realtime.RoomInfo.toObject(message.rooms[j], options, _depth + 1);
            }
            return object;
        };

        /**
         * Converts this RoomState to JSON.
         * @function toJSON
         * @memberof realtime.RoomState
         * @instance
         * @returns {Object.<string,*>} JSON object
         */
        RoomState.prototype.toJSON = function() {
            return RoomState.toObject(this, $protobuf.util.toJSONOptions);
        };

        /**
         * Gets the type url for RoomState
         * @function getTypeUrl
         * @memberof realtime.RoomState
         * @static
         * @param {string} [prefix] Custom type url prefix, defaults to `"type.googleapis.com"`
         * @returns {string} The type url
         */
        RoomState.getTypeUrl = function(prefix) {
            if (prefix === $undefined)
                prefix = "type.googleapis.com";
            return prefix + "/realtime.RoomState";
        };

        return RoomState;
    })();

    realtime.UserDelta = (function() {

        /**
         * Properties of a UserDelta.
         * @typedef {Object} realtime.UserDelta.$Properties
         * @property {realtime.UserStats.$Properties|null} [userStats] UserDelta userStats
         * @property {realtime.BossUserStats.$Properties|null} [myBossStats] UserDelta myBossStats
         * @property {number|Long|null} [myBossKills] UserDelta myBossKills
         * @property {number|Long|null} [totalBossKills] UserDelta totalBossKills
         * @property {string|null} [roomId] UserDelta roomId
         * @property {realtime.Loadout.$Properties|null} [loadout] UserDelta loadout
         * @property {realtime.CombatStats.$Properties|null} [combatStats] UserDelta combatStats
         * @property {number|Long|null} [gold] UserDelta gold
         * @property {number|Long|null} [stones] UserDelta stones
         * @property {number|Long|null} [talentPoints] UserDelta talentPoints
         * @property {Array.<realtime.Reward.$Properties>|null} [recentRewards] UserDelta recentRewards
         * @property {Array.<realtime.TalentTriggerEvent.$Properties>|null} [talentEvents] UserDelta talentEvents
         * @property {realtime.TalentCombatState.$Properties|null} [talentCombatState] UserDelta talentCombatState
         * @property {string|null} [equippedBattleClickSkinId] UserDelta equippedBattleClickSkinId
         * @property {string|null} [equippedBattleClickCursorImagePath] UserDelta equippedBattleClickCursorImagePath
         * @property {Array.<Uint8Array>} [$unknowns] Unknown fields preserved while decoding when enabled
         */

        /**
         * Properties of a UserDelta.
         * @memberof realtime
         * @interface IUserDelta
         * @augments realtime.UserDelta.$Properties
         * @deprecated Use realtime.UserDelta.$Properties instead.
         */

        /**
         * Shape of a UserDelta.
         * @typedef {realtime.UserDelta.$Properties} realtime.UserDelta.$Shape
         */

        /**
         * Constructs a new UserDelta.
         * @memberof realtime
         * @classdesc Represents a UserDelta.
         * @constructor
         * @param {realtime.UserDelta.$Properties=} [properties] Properties to set
         * @property {Array.<Uint8Array>} [$unknowns] Unknown fields preserved while decoding when enabled
         */
        const UserDelta = function (properties) {
            this.recentRewards = [];
            this.talentEvents = [];
            if (properties)
                for (let keys = $Object.keys(properties), i = 0; i < keys.length; ++i)
                    if (properties[keys[i]] != null && keys[i] !== "__proto__")
                        this[keys[i]] = properties[keys[i]];
        };

        /**
         * UserDelta userStats.
         * @member {realtime.UserStats.$Properties|null|undefined} userStats
         * @memberof realtime.UserDelta
         * @instance
         */
        UserDelta.prototype.userStats = null;

        /**
         * UserDelta myBossStats.
         * @member {realtime.BossUserStats.$Properties|null|undefined} myBossStats
         * @memberof realtime.UserDelta
         * @instance
         */
        UserDelta.prototype.myBossStats = null;

        /**
         * UserDelta myBossKills.
         * @member {number|Long} myBossKills
         * @memberof realtime.UserDelta
         * @instance
         */
        UserDelta.prototype.myBossKills = $util.Long ? $util.Long.fromBits(0,0,false) : 0;

        /**
         * UserDelta totalBossKills.
         * @member {number|Long} totalBossKills
         * @memberof realtime.UserDelta
         * @instance
         */
        UserDelta.prototype.totalBossKills = $util.Long ? $util.Long.fromBits(0,0,false) : 0;

        /**
         * UserDelta roomId.
         * @member {string} roomId
         * @memberof realtime.UserDelta
         * @instance
         */
        UserDelta.prototype.roomId = "";

        /**
         * UserDelta loadout.
         * @member {realtime.Loadout.$Properties|null|undefined} loadout
         * @memberof realtime.UserDelta
         * @instance
         */
        UserDelta.prototype.loadout = null;

        /**
         * UserDelta combatStats.
         * @member {realtime.CombatStats.$Properties|null|undefined} combatStats
         * @memberof realtime.UserDelta
         * @instance
         */
        UserDelta.prototype.combatStats = null;

        /**
         * UserDelta gold.
         * @member {number|Long} gold
         * @memberof realtime.UserDelta
         * @instance
         */
        UserDelta.prototype.gold = $util.Long ? $util.Long.fromBits(0,0,false) : 0;

        /**
         * UserDelta stones.
         * @member {number|Long} stones
         * @memberof realtime.UserDelta
         * @instance
         */
        UserDelta.prototype.stones = $util.Long ? $util.Long.fromBits(0,0,false) : 0;

        /**
         * UserDelta talentPoints.
         * @member {number|Long} talentPoints
         * @memberof realtime.UserDelta
         * @instance
         */
        UserDelta.prototype.talentPoints = $util.Long ? $util.Long.fromBits(0,0,false) : 0;

        /**
         * UserDelta recentRewards.
         * @member {Array.<realtime.Reward.$Properties>} recentRewards
         * @memberof realtime.UserDelta
         * @instance
         */
        UserDelta.prototype.recentRewards = $util.emptyArray;

        /**
         * UserDelta talentEvents.
         * @member {Array.<realtime.TalentTriggerEvent.$Properties>} talentEvents
         * @memberof realtime.UserDelta
         * @instance
         */
        UserDelta.prototype.talentEvents = $util.emptyArray;

        /**
         * UserDelta talentCombatState.
         * @member {realtime.TalentCombatState.$Properties|null|undefined} talentCombatState
         * @memberof realtime.UserDelta
         * @instance
         */
        UserDelta.prototype.talentCombatState = null;

        /**
         * UserDelta equippedBattleClickSkinId.
         * @member {string} equippedBattleClickSkinId
         * @memberof realtime.UserDelta
         * @instance
         */
        UserDelta.prototype.equippedBattleClickSkinId = "";

        /**
         * UserDelta equippedBattleClickCursorImagePath.
         * @member {string} equippedBattleClickCursorImagePath
         * @memberof realtime.UserDelta
         * @instance
         */
        UserDelta.prototype.equippedBattleClickCursorImagePath = "";

        /**
         * Creates a new UserDelta instance using the specified properties.
         * @function create
         * @memberof realtime.UserDelta
         * @static
         * @param {realtime.UserDelta.$Properties=} [properties] Properties to set
         * @returns {realtime.UserDelta} UserDelta instance
         * @type {{
         *   (properties: realtime.UserDelta.$Shape): realtime.UserDelta & realtime.UserDelta.$Shape;
         *   (properties?: realtime.UserDelta.$Properties): realtime.UserDelta;
         * }}
         */
        UserDelta.create = function(properties) {
            return new UserDelta(properties);
        };

        /**
         * Encodes the specified UserDelta message. Does not implicitly {@link realtime.UserDelta.verify|verify} messages.
         * @function encode
         * @memberof realtime.UserDelta
         * @static
         * @param {realtime.UserDelta.$Properties} message UserDelta message or plain object to encode
         * @param {$protobuf.Writer} [writer] Writer to encode to
         * @returns {$protobuf.Writer} Writer
         */
        UserDelta.encode = function (message, writer, _depth) {
            if (!writer)
                writer = $Writer.create();
            if (_depth === $undefined)
                _depth = 0;
            if (_depth > $util.recursionLimit)
                throw $Error("max depth exceeded");
            if (message.userStats != null && $Object.hasOwnProperty.call(message, "userStats"))
                $root.realtime.UserStats.encode(message.userStats, writer.uint32(/* id 1, wireType 2 =*/10).fork(), _depth + 1).ldelim();
            if (message.myBossStats != null && $Object.hasOwnProperty.call(message, "myBossStats"))
                $root.realtime.BossUserStats.encode(message.myBossStats, writer.uint32(/* id 2, wireType 2 =*/18).fork(), _depth + 1).ldelim();
            if (message.myBossKills != null && $Object.hasOwnProperty.call(message, "myBossKills") && (typeof message.myBossKills === "object" ? message.myBossKills.low || message.myBossKills.high : message.myBossKills !== 0))
                writer.uint32(/* id 3, wireType 0 =*/24).int64(message.myBossKills);
            if (message.totalBossKills != null && $Object.hasOwnProperty.call(message, "totalBossKills") && (typeof message.totalBossKills === "object" ? message.totalBossKills.low || message.totalBossKills.high : message.totalBossKills !== 0))
                writer.uint32(/* id 4, wireType 0 =*/32).int64(message.totalBossKills);
            if (message.roomId != null && $Object.hasOwnProperty.call(message, "roomId") && message.roomId !== "")
                writer.uint32(/* id 5, wireType 2 =*/42).string(message.roomId);
            if (message.loadout != null && $Object.hasOwnProperty.call(message, "loadout"))
                $root.realtime.Loadout.encode(message.loadout, writer.uint32(/* id 6, wireType 2 =*/50).fork(), _depth + 1).ldelim();
            if (message.combatStats != null && $Object.hasOwnProperty.call(message, "combatStats"))
                $root.realtime.CombatStats.encode(message.combatStats, writer.uint32(/* id 7, wireType 2 =*/58).fork(), _depth + 1).ldelim();
            if (message.gold != null && $Object.hasOwnProperty.call(message, "gold") && (typeof message.gold === "object" ? message.gold.low || message.gold.high : message.gold !== 0))
                writer.uint32(/* id 8, wireType 0 =*/64).int64(message.gold);
            if (message.stones != null && $Object.hasOwnProperty.call(message, "stones") && (typeof message.stones === "object" ? message.stones.low || message.stones.high : message.stones !== 0))
                writer.uint32(/* id 9, wireType 0 =*/72).int64(message.stones);
            if (message.talentPoints != null && $Object.hasOwnProperty.call(message, "talentPoints") && (typeof message.talentPoints === "object" ? message.talentPoints.low || message.talentPoints.high : message.talentPoints !== 0))
                writer.uint32(/* id 10, wireType 0 =*/80).int64(message.talentPoints);
            if (message.recentRewards != null && message.recentRewards.length)
                for (let i = 0; i < message.recentRewards.length; ++i)
                    $root.realtime.Reward.encode(message.recentRewards[i], writer.uint32(/* id 11, wireType 2 =*/90).fork(), _depth + 1).ldelim();
            if (message.talentEvents != null && message.talentEvents.length)
                for (let i = 0; i < message.talentEvents.length; ++i)
                    $root.realtime.TalentTriggerEvent.encode(message.talentEvents[i], writer.uint32(/* id 12, wireType 2 =*/98).fork(), _depth + 1).ldelim();
            if (message.talentCombatState != null && $Object.hasOwnProperty.call(message, "talentCombatState"))
                $root.realtime.TalentCombatState.encode(message.talentCombatState, writer.uint32(/* id 13, wireType 2 =*/106).fork(), _depth + 1).ldelim();
            if (message.equippedBattleClickSkinId != null && $Object.hasOwnProperty.call(message, "equippedBattleClickSkinId") && message.equippedBattleClickSkinId !== "")
                writer.uint32(/* id 14, wireType 2 =*/114).string(message.equippedBattleClickSkinId);
            if (message.equippedBattleClickCursorImagePath != null && $Object.hasOwnProperty.call(message, "equippedBattleClickCursorImagePath") && message.equippedBattleClickCursorImagePath !== "")
                writer.uint32(/* id 15, wireType 2 =*/122).string(message.equippedBattleClickCursorImagePath);
            if (message.$unknowns != null && $Object.hasOwnProperty.call(message, "$unknowns"))
                for (let i = 0; i < message.$unknowns.length; ++i)
                    writer.raw(message.$unknowns[i]);
            return writer;
        };

        /**
         * Encodes the specified UserDelta message, length delimited. Does not implicitly {@link realtime.UserDelta.verify|verify} messages.
         * @function encodeDelimited
         * @memberof realtime.UserDelta
         * @static
         * @param {realtime.UserDelta.$Properties} message UserDelta message or plain object to encode
         * @param {$protobuf.Writer} [writer] Writer to encode to
         * @returns {$protobuf.Writer} Writer
         */
        UserDelta.encodeDelimited = function(message, writer) {
            return this.encode(message, (writer || $Writer.create()).fork()).ldelim();
        };

        /**
         * Decodes a UserDelta message from the specified reader or buffer.
         * @function decode
         * @memberof realtime.UserDelta
         * @static
         * @param {$protobuf.Reader|Uint8Array} reader Reader or buffer to decode from
         * @param {number} [length] Message length if known beforehand
         * @returns {realtime.UserDelta & realtime.UserDelta.$Shape} UserDelta
         * @throws {Error} If the payload is not a reader or valid buffer
         * @throws {$protobuf.util.ProtocolError} If required fields are missing
         */
        UserDelta.decode = function (reader, length, _end, _depth, _target) {
            if (!(reader instanceof $Reader))
                reader = $Reader.create(reader);
            if (_depth === $undefined)
                _depth = 0;
            if (_depth > $Reader.recursionLimit)
                throw $Error("max depth exceeded");
            let end, message, value;
            if (length === $undefined)
                end = reader.len;
            else {
                end = reader.pos + length;
                if (end > reader.len)
                    throw $RangeError("index out of range");
                length = reader.len;
                reader.len = end;
            }
            message = _target || new $root.realtime.UserDelta();
            while (reader.pos < end) {
                let start = reader.pos;
                let tag = reader.tag();
                if (tag === _end) {
                    _end = $undefined;
                    break;
                }
                let wireType = tag & 7;
                switch (tag >>>= 3) {
                case 1: {
                        if (wireType !== 2)
                            break;
                        message.userStats = $root.realtime.UserStats.decode(reader, reader.size(), $undefined, _depth + 1, message.userStats);
                        continue;
                    }
                case 2: {
                        if (wireType !== 2)
                            break;
                        message.myBossStats = $root.realtime.BossUserStats.decode(reader, reader.size(), $undefined, _depth + 1, message.myBossStats);
                        continue;
                    }
                case 3: {
                        if (wireType !== 0)
                            break;
                        if (typeof (value = reader.int64()) === "object" ? value.low || value.high : value !== 0)
                            message.myBossKills = value;
                        else
                            delete message.myBossKills;
                        continue;
                    }
                case 4: {
                        if (wireType !== 0)
                            break;
                        if (typeof (value = reader.int64()) === "object" ? value.low || value.high : value !== 0)
                            message.totalBossKills = value;
                        else
                            delete message.totalBossKills;
                        continue;
                    }
                case 5: {
                        if (wireType !== 2)
                            break;
                        if ((value = reader.stringVerify()).length)
                            message.roomId = value;
                        else
                            delete message.roomId;
                        continue;
                    }
                case 6: {
                        if (wireType !== 2)
                            break;
                        message.loadout = $root.realtime.Loadout.decode(reader, reader.size(), $undefined, _depth + 1, message.loadout);
                        continue;
                    }
                case 7: {
                        if (wireType !== 2)
                            break;
                        message.combatStats = $root.realtime.CombatStats.decode(reader, reader.size(), $undefined, _depth + 1, message.combatStats);
                        continue;
                    }
                case 8: {
                        if (wireType !== 0)
                            break;
                        if (typeof (value = reader.int64()) === "object" ? value.low || value.high : value !== 0)
                            message.gold = value;
                        else
                            delete message.gold;
                        continue;
                    }
                case 9: {
                        if (wireType !== 0)
                            break;
                        if (typeof (value = reader.int64()) === "object" ? value.low || value.high : value !== 0)
                            message.stones = value;
                        else
                            delete message.stones;
                        continue;
                    }
                case 10: {
                        if (wireType !== 0)
                            break;
                        if (typeof (value = reader.int64()) === "object" ? value.low || value.high : value !== 0)
                            message.talentPoints = value;
                        else
                            delete message.talentPoints;
                        continue;
                    }
                case 11: {
                        if (wireType !== 2)
                            break;
                        if (!(message.recentRewards && message.recentRewards.length))
                            message.recentRewards = [];
                        message.recentRewards.push($root.realtime.Reward.decode(reader, reader.size(), $undefined, _depth + 1));
                        continue;
                    }
                case 12: {
                        if (wireType !== 2)
                            break;
                        if (!(message.talentEvents && message.talentEvents.length))
                            message.talentEvents = [];
                        message.talentEvents.push($root.realtime.TalentTriggerEvent.decode(reader, reader.size(), $undefined, _depth + 1));
                        continue;
                    }
                case 13: {
                        if (wireType !== 2)
                            break;
                        message.talentCombatState = $root.realtime.TalentCombatState.decode(reader, reader.size(), $undefined, _depth + 1, message.talentCombatState);
                        continue;
                    }
                case 14: {
                        if (wireType !== 2)
                            break;
                        if ((value = reader.stringVerify()).length)
                            message.equippedBattleClickSkinId = value;
                        else
                            delete message.equippedBattleClickSkinId;
                        continue;
                    }
                case 15: {
                        if (wireType !== 2)
                            break;
                        if ((value = reader.stringVerify()).length)
                            message.equippedBattleClickCursorImagePath = value;
                        else
                            delete message.equippedBattleClickCursorImagePath;
                        continue;
                    }
                }
                reader.skipType(wireType, _depth, tag);
                if (!reader.discardUnknown) {
                    $util.makeProp(message, "$unknowns", false);
                    (message.$unknowns || (message.$unknowns = [])).push(reader.raw(start, reader.pos));
                }
            }
            if (length !== $undefined) {
                if (reader.pos !== end)
                    throw $RangeError("index out of range");
                reader.len = length;
            }
            if (_end !== $undefined)
                throw $Error("missing end group");
            return message;
        };

        /**
         * Decodes a UserDelta message from the specified reader or buffer, length delimited.
         * @function decodeDelimited
         * @memberof realtime.UserDelta
         * @static
         * @param {$protobuf.Reader|Uint8Array} reader Reader or buffer to decode from
         * @returns {realtime.UserDelta & realtime.UserDelta.$Shape} UserDelta
         * @throws {Error} If the payload is not a reader or valid buffer
         * @throws {$protobuf.util.ProtocolError} If required fields are missing
         */
        UserDelta.decodeDelimited = function(reader) {
            if (!(reader instanceof $Reader))
                reader = new $Reader(reader);
            return this.decode(reader, reader.size());
        };

        /**
         * Verifies a UserDelta message.
         * @function verify
         * @memberof realtime.UserDelta
         * @static
         * @param {Object.<string,*>} message Plain object to verify
         * @returns {string|null} `null` if valid, otherwise the reason why it is not
         */
        UserDelta.verify = function (message, _depth) {
            if (typeof message !== "object" || message === null)
                return "object expected";
            if (_depth === $undefined)
                _depth = 0;
            if (_depth > $util.recursionLimit)
                return "max depth exceeded";
            if (message.userStats != null && $Object.hasOwnProperty.call(message, "userStats")) {
                let error = $root.realtime.UserStats.verify(message.userStats, _depth + 1);
                if (error)
                    return "userStats." + error;
            }
            if (message.myBossStats != null && $Object.hasOwnProperty.call(message, "myBossStats")) {
                let error = $root.realtime.BossUserStats.verify(message.myBossStats, _depth + 1);
                if (error)
                    return "myBossStats." + error;
            }
            if (message.myBossKills != null && $Object.hasOwnProperty.call(message, "myBossKills"))
                if (!$util.isInteger(message.myBossKills) && !(message.myBossKills && $util.isInteger(message.myBossKills.low) && $util.isInteger(message.myBossKills.high)))
                    return "myBossKills: integer|Long expected";
            if (message.totalBossKills != null && $Object.hasOwnProperty.call(message, "totalBossKills"))
                if (!$util.isInteger(message.totalBossKills) && !(message.totalBossKills && $util.isInteger(message.totalBossKills.low) && $util.isInteger(message.totalBossKills.high)))
                    return "totalBossKills: integer|Long expected";
            if (message.roomId != null && $Object.hasOwnProperty.call(message, "roomId"))
                if (!$util.isString(message.roomId))
                    return "roomId: string expected";
            if (message.loadout != null && $Object.hasOwnProperty.call(message, "loadout")) {
                let error = $root.realtime.Loadout.verify(message.loadout, _depth + 1);
                if (error)
                    return "loadout." + error;
            }
            if (message.combatStats != null && $Object.hasOwnProperty.call(message, "combatStats")) {
                let error = $root.realtime.CombatStats.verify(message.combatStats, _depth + 1);
                if (error)
                    return "combatStats." + error;
            }
            if (message.gold != null && $Object.hasOwnProperty.call(message, "gold"))
                if (!$util.isInteger(message.gold) && !(message.gold && $util.isInteger(message.gold.low) && $util.isInteger(message.gold.high)))
                    return "gold: integer|Long expected";
            if (message.stones != null && $Object.hasOwnProperty.call(message, "stones"))
                if (!$util.isInteger(message.stones) && !(message.stones && $util.isInteger(message.stones.low) && $util.isInteger(message.stones.high)))
                    return "stones: integer|Long expected";
            if (message.talentPoints != null && $Object.hasOwnProperty.call(message, "talentPoints"))
                if (!$util.isInteger(message.talentPoints) && !(message.talentPoints && $util.isInteger(message.talentPoints.low) && $util.isInteger(message.talentPoints.high)))
                    return "talentPoints: integer|Long expected";
            if (message.recentRewards != null && $Object.hasOwnProperty.call(message, "recentRewards")) {
                if (!$Array.isArray(message.recentRewards))
                    return "recentRewards: array expected";
                for (let i = 0; i < message.recentRewards.length; ++i) {
                    let error = $root.realtime.Reward.verify(message.recentRewards[i], _depth + 1);
                    if (error)
                        return "recentRewards." + error;
                }
            }
            if (message.talentEvents != null && $Object.hasOwnProperty.call(message, "talentEvents")) {
                if (!$Array.isArray(message.talentEvents))
                    return "talentEvents: array expected";
                for (let i = 0; i < message.talentEvents.length; ++i) {
                    let error = $root.realtime.TalentTriggerEvent.verify(message.talentEvents[i], _depth + 1);
                    if (error)
                        return "talentEvents." + error;
                }
            }
            if (message.talentCombatState != null && $Object.hasOwnProperty.call(message, "talentCombatState")) {
                let error = $root.realtime.TalentCombatState.verify(message.talentCombatState, _depth + 1);
                if (error)
                    return "talentCombatState." + error;
            }
            if (message.equippedBattleClickSkinId != null && $Object.hasOwnProperty.call(message, "equippedBattleClickSkinId"))
                if (!$util.isString(message.equippedBattleClickSkinId))
                    return "equippedBattleClickSkinId: string expected";
            if (message.equippedBattleClickCursorImagePath != null && $Object.hasOwnProperty.call(message, "equippedBattleClickCursorImagePath"))
                if (!$util.isString(message.equippedBattleClickCursorImagePath))
                    return "equippedBattleClickCursorImagePath: string expected";
            return null;
        };

        /**
         * Creates a UserDelta message from a plain object. Also converts values to their respective internal types.
         * @function fromObject
         * @memberof realtime.UserDelta
         * @static
         * @param {Object.<string,*>} object Plain object
         * @returns {realtime.UserDelta} UserDelta
         */
        UserDelta.fromObject = function (object, _depth) {
            if (object instanceof $root.realtime.UserDelta)
                return object;
            if (!$util.isObject(object))
                throw $TypeError(".realtime.UserDelta: object expected");
            if (_depth === $undefined)
                _depth = 0;
            if (_depth > $util.recursionLimit)
                throw $Error("max depth exceeded");
            let message = new $root.realtime.UserDelta();
            if (object.userStats != null) {
                if (!$util.isObject(object.userStats))
                    throw $TypeError(".realtime.UserDelta.userStats: object expected");
                message.userStats = $root.realtime.UserStats.fromObject(object.userStats, _depth + 1);
            }
            if (object.myBossStats != null) {
                if (!$util.isObject(object.myBossStats))
                    throw $TypeError(".realtime.UserDelta.myBossStats: object expected");
                message.myBossStats = $root.realtime.BossUserStats.fromObject(object.myBossStats, _depth + 1);
            }
            if (object.myBossKills != null)
                if (typeof object.myBossKills === "object" ? object.myBossKills.low || object.myBossKills.high : $Number(object.myBossKills) !== 0)
                    if ($util.Long)
                        message.myBossKills = $util.Long.fromValue(object.myBossKills, false);
                    else if (typeof object.myBossKills === "string")
                        message.myBossKills = $parseInt(object.myBossKills, 10);
                    else if (typeof object.myBossKills === "number")
                        message.myBossKills = object.myBossKills;
                    else if (typeof object.myBossKills === "object")
                        message.myBossKills = new $util.LongBits(object.myBossKills.low >>> 0, object.myBossKills.high >>> 0).toNumber();
            if (object.totalBossKills != null)
                if (typeof object.totalBossKills === "object" ? object.totalBossKills.low || object.totalBossKills.high : $Number(object.totalBossKills) !== 0)
                    if ($util.Long)
                        message.totalBossKills = $util.Long.fromValue(object.totalBossKills, false);
                    else if (typeof object.totalBossKills === "string")
                        message.totalBossKills = $parseInt(object.totalBossKills, 10);
                    else if (typeof object.totalBossKills === "number")
                        message.totalBossKills = object.totalBossKills;
                    else if (typeof object.totalBossKills === "object")
                        message.totalBossKills = new $util.LongBits(object.totalBossKills.low >>> 0, object.totalBossKills.high >>> 0).toNumber();
            if (object.roomId != null)
                if (typeof object.roomId !== "string" || object.roomId.length)
                    message.roomId = $String(object.roomId);
            if (object.loadout != null) {
                if (!$util.isObject(object.loadout))
                    throw $TypeError(".realtime.UserDelta.loadout: object expected");
                message.loadout = $root.realtime.Loadout.fromObject(object.loadout, _depth + 1);
            }
            if (object.combatStats != null) {
                if (!$util.isObject(object.combatStats))
                    throw $TypeError(".realtime.UserDelta.combatStats: object expected");
                message.combatStats = $root.realtime.CombatStats.fromObject(object.combatStats, _depth + 1);
            }
            if (object.gold != null)
                if (typeof object.gold === "object" ? object.gold.low || object.gold.high : $Number(object.gold) !== 0)
                    if ($util.Long)
                        message.gold = $util.Long.fromValue(object.gold, false);
                    else if (typeof object.gold === "string")
                        message.gold = $parseInt(object.gold, 10);
                    else if (typeof object.gold === "number")
                        message.gold = object.gold;
                    else if (typeof object.gold === "object")
                        message.gold = new $util.LongBits(object.gold.low >>> 0, object.gold.high >>> 0).toNumber();
            if (object.stones != null)
                if (typeof object.stones === "object" ? object.stones.low || object.stones.high : $Number(object.stones) !== 0)
                    if ($util.Long)
                        message.stones = $util.Long.fromValue(object.stones, false);
                    else if (typeof object.stones === "string")
                        message.stones = $parseInt(object.stones, 10);
                    else if (typeof object.stones === "number")
                        message.stones = object.stones;
                    else if (typeof object.stones === "object")
                        message.stones = new $util.LongBits(object.stones.low >>> 0, object.stones.high >>> 0).toNumber();
            if (object.talentPoints != null)
                if (typeof object.talentPoints === "object" ? object.talentPoints.low || object.talentPoints.high : $Number(object.talentPoints) !== 0)
                    if ($util.Long)
                        message.talentPoints = $util.Long.fromValue(object.talentPoints, false);
                    else if (typeof object.talentPoints === "string")
                        message.talentPoints = $parseInt(object.talentPoints, 10);
                    else if (typeof object.talentPoints === "number")
                        message.talentPoints = object.talentPoints;
                    else if (typeof object.talentPoints === "object")
                        message.talentPoints = new $util.LongBits(object.talentPoints.low >>> 0, object.talentPoints.high >>> 0).toNumber();
            if (object.recentRewards) {
                if (!$Array.isArray(object.recentRewards))
                    throw $TypeError(".realtime.UserDelta.recentRewards: array expected");
                message.recentRewards = $Array(object.recentRewards.length);
                for (let i = 0; i < object.recentRewards.length; ++i) {
                    if (!$util.isObject(object.recentRewards[i]))
                        throw $TypeError(".realtime.UserDelta.recentRewards: object expected");
                    message.recentRewards[i] = $root.realtime.Reward.fromObject(object.recentRewards[i], _depth + 1);
                }
            }
            if (object.talentEvents) {
                if (!$Array.isArray(object.talentEvents))
                    throw $TypeError(".realtime.UserDelta.talentEvents: array expected");
                message.talentEvents = $Array(object.talentEvents.length);
                for (let i = 0; i < object.talentEvents.length; ++i) {
                    if (!$util.isObject(object.talentEvents[i]))
                        throw $TypeError(".realtime.UserDelta.talentEvents: object expected");
                    message.talentEvents[i] = $root.realtime.TalentTriggerEvent.fromObject(object.talentEvents[i], _depth + 1);
                }
            }
            if (object.talentCombatState != null) {
                if (!$util.isObject(object.talentCombatState))
                    throw $TypeError(".realtime.UserDelta.talentCombatState: object expected");
                message.talentCombatState = $root.realtime.TalentCombatState.fromObject(object.talentCombatState, _depth + 1);
            }
            if (object.equippedBattleClickSkinId != null)
                if (typeof object.equippedBattleClickSkinId !== "string" || object.equippedBattleClickSkinId.length)
                    message.equippedBattleClickSkinId = $String(object.equippedBattleClickSkinId);
            if (object.equippedBattleClickCursorImagePath != null)
                if (typeof object.equippedBattleClickCursorImagePath !== "string" || object.equippedBattleClickCursorImagePath.length)
                    message.equippedBattleClickCursorImagePath = $String(object.equippedBattleClickCursorImagePath);
            return message;
        };

        /**
         * Creates a plain object from a UserDelta message. Also converts values to other types if specified.
         * @function toObject
         * @memberof realtime.UserDelta
         * @static
         * @param {realtime.UserDelta} message UserDelta
         * @param {$protobuf.IConversionOptions} [options] Conversion options
         * @returns {Object.<string,*>} Plain object
         */
        UserDelta.toObject = function (message, options, _depth) {
            if (!options)
                options = {};
            if (_depth === $undefined)
                _depth = 0;
            if (_depth > $util.recursionLimit)
                throw $Error("max depth exceeded");
            let object = {};
            if (options.arrays || options.defaults) {
                object.recentRewards = [];
                object.talentEvents = [];
            }
            if (options.defaults) {
                object.userStats = null;
                object.myBossStats = null;
                if ($util.Long) {
                    let long = new $util.Long(0, 0, false);
                    object.myBossKills = options.longs === $String ? long.toString() : options.longs === $Number ? long.toNumber() : typeof $BigInt !== "undefined" && options.longs === $BigInt ? long.toBigInt() : long;
                } else
                    object.myBossKills = options.longs === $String ? "0" : typeof $BigInt !== "undefined" && options.longs === $BigInt ? $BigInt("0") : 0;
                if ($util.Long) {
                    let long = new $util.Long(0, 0, false);
                    object.totalBossKills = options.longs === $String ? long.toString() : options.longs === $Number ? long.toNumber() : typeof $BigInt !== "undefined" && options.longs === $BigInt ? long.toBigInt() : long;
                } else
                    object.totalBossKills = options.longs === $String ? "0" : typeof $BigInt !== "undefined" && options.longs === $BigInt ? $BigInt("0") : 0;
                object.roomId = "";
                object.loadout = null;
                object.combatStats = null;
                if ($util.Long) {
                    let long = new $util.Long(0, 0, false);
                    object.gold = options.longs === $String ? long.toString() : options.longs === $Number ? long.toNumber() : typeof $BigInt !== "undefined" && options.longs === $BigInt ? long.toBigInt() : long;
                } else
                    object.gold = options.longs === $String ? "0" : typeof $BigInt !== "undefined" && options.longs === $BigInt ? $BigInt("0") : 0;
                if ($util.Long) {
                    let long = new $util.Long(0, 0, false);
                    object.stones = options.longs === $String ? long.toString() : options.longs === $Number ? long.toNumber() : typeof $BigInt !== "undefined" && options.longs === $BigInt ? long.toBigInt() : long;
                } else
                    object.stones = options.longs === $String ? "0" : typeof $BigInt !== "undefined" && options.longs === $BigInt ? $BigInt("0") : 0;
                if ($util.Long) {
                    let long = new $util.Long(0, 0, false);
                    object.talentPoints = options.longs === $String ? long.toString() : options.longs === $Number ? long.toNumber() : typeof $BigInt !== "undefined" && options.longs === $BigInt ? long.toBigInt() : long;
                } else
                    object.talentPoints = options.longs === $String ? "0" : typeof $BigInt !== "undefined" && options.longs === $BigInt ? $BigInt("0") : 0;
                object.talentCombatState = null;
                object.equippedBattleClickSkinId = "";
                object.equippedBattleClickCursorImagePath = "";
            }
            if (message.userStats != null && $Object.hasOwnProperty.call(message, "userStats"))
                object.userStats = $root.realtime.UserStats.toObject(message.userStats, options, _depth + 1);
            if (message.myBossStats != null && $Object.hasOwnProperty.call(message, "myBossStats"))
                object.myBossStats = $root.realtime.BossUserStats.toObject(message.myBossStats, options, _depth + 1);
            if (message.myBossKills != null && $Object.hasOwnProperty.call(message, "myBossKills"))
                if (typeof $BigInt !== "undefined" && options.longs === $BigInt)
                    object.myBossKills = typeof message.myBossKills === "number" ? $BigInt(message.myBossKills) : $util.Long.fromBits(message.myBossKills.low >>> 0, message.myBossKills.high >>> 0, false).toBigInt();
                else if (typeof message.myBossKills === "number")
                    object.myBossKills = options.longs === $String ? $String(message.myBossKills) : message.myBossKills;
                else
                    object.myBossKills = options.longs === $String ? $util.Long.prototype.toString.call(message.myBossKills) : options.longs === $Number ? new $util.LongBits(message.myBossKills.low >>> 0, message.myBossKills.high >>> 0).toNumber() : message.myBossKills;
            if (message.totalBossKills != null && $Object.hasOwnProperty.call(message, "totalBossKills"))
                if (typeof $BigInt !== "undefined" && options.longs === $BigInt)
                    object.totalBossKills = typeof message.totalBossKills === "number" ? $BigInt(message.totalBossKills) : $util.Long.fromBits(message.totalBossKills.low >>> 0, message.totalBossKills.high >>> 0, false).toBigInt();
                else if (typeof message.totalBossKills === "number")
                    object.totalBossKills = options.longs === $String ? $String(message.totalBossKills) : message.totalBossKills;
                else
                    object.totalBossKills = options.longs === $String ? $util.Long.prototype.toString.call(message.totalBossKills) : options.longs === $Number ? new $util.LongBits(message.totalBossKills.low >>> 0, message.totalBossKills.high >>> 0).toNumber() : message.totalBossKills;
            if (message.roomId != null && $Object.hasOwnProperty.call(message, "roomId"))
                object.roomId = message.roomId;
            if (message.loadout != null && $Object.hasOwnProperty.call(message, "loadout"))
                object.loadout = $root.realtime.Loadout.toObject(message.loadout, options, _depth + 1);
            if (message.combatStats != null && $Object.hasOwnProperty.call(message, "combatStats"))
                object.combatStats = $root.realtime.CombatStats.toObject(message.combatStats, options, _depth + 1);
            if (message.gold != null && $Object.hasOwnProperty.call(message, "gold"))
                if (typeof $BigInt !== "undefined" && options.longs === $BigInt)
                    object.gold = typeof message.gold === "number" ? $BigInt(message.gold) : $util.Long.fromBits(message.gold.low >>> 0, message.gold.high >>> 0, false).toBigInt();
                else if (typeof message.gold === "number")
                    object.gold = options.longs === $String ? $String(message.gold) : message.gold;
                else
                    object.gold = options.longs === $String ? $util.Long.prototype.toString.call(message.gold) : options.longs === $Number ? new $util.LongBits(message.gold.low >>> 0, message.gold.high >>> 0).toNumber() : message.gold;
            if (message.stones != null && $Object.hasOwnProperty.call(message, "stones"))
                if (typeof $BigInt !== "undefined" && options.longs === $BigInt)
                    object.stones = typeof message.stones === "number" ? $BigInt(message.stones) : $util.Long.fromBits(message.stones.low >>> 0, message.stones.high >>> 0, false).toBigInt();
                else if (typeof message.stones === "number")
                    object.stones = options.longs === $String ? $String(message.stones) : message.stones;
                else
                    object.stones = options.longs === $String ? $util.Long.prototype.toString.call(message.stones) : options.longs === $Number ? new $util.LongBits(message.stones.low >>> 0, message.stones.high >>> 0).toNumber() : message.stones;
            if (message.talentPoints != null && $Object.hasOwnProperty.call(message, "talentPoints"))
                if (typeof $BigInt !== "undefined" && options.longs === $BigInt)
                    object.talentPoints = typeof message.talentPoints === "number" ? $BigInt(message.talentPoints) : $util.Long.fromBits(message.talentPoints.low >>> 0, message.talentPoints.high >>> 0, false).toBigInt();
                else if (typeof message.talentPoints === "number")
                    object.talentPoints = options.longs === $String ? $String(message.talentPoints) : message.talentPoints;
                else
                    object.talentPoints = options.longs === $String ? $util.Long.prototype.toString.call(message.talentPoints) : options.longs === $Number ? new $util.LongBits(message.talentPoints.low >>> 0, message.talentPoints.high >>> 0).toNumber() : message.talentPoints;
            if (message.recentRewards && message.recentRewards.length) {
                object.recentRewards = $Array(message.recentRewards.length);
                for (let j = 0; j < message.recentRewards.length; ++j)
                    object.recentRewards[j] = $root.realtime.Reward.toObject(message.recentRewards[j], options, _depth + 1);
            }
            if (message.talentEvents && message.talentEvents.length) {
                object.talentEvents = $Array(message.talentEvents.length);
                for (let j = 0; j < message.talentEvents.length; ++j)
                    object.talentEvents[j] = $root.realtime.TalentTriggerEvent.toObject(message.talentEvents[j], options, _depth + 1);
            }
            if (message.talentCombatState != null && $Object.hasOwnProperty.call(message, "talentCombatState"))
                object.talentCombatState = $root.realtime.TalentCombatState.toObject(message.talentCombatState, options, _depth + 1);
            if (message.equippedBattleClickSkinId != null && $Object.hasOwnProperty.call(message, "equippedBattleClickSkinId"))
                object.equippedBattleClickSkinId = message.equippedBattleClickSkinId;
            if (message.equippedBattleClickCursorImagePath != null && $Object.hasOwnProperty.call(message, "equippedBattleClickCursorImagePath"))
                object.equippedBattleClickCursorImagePath = message.equippedBattleClickCursorImagePath;
            return object;
        };

        /**
         * Converts this UserDelta to JSON.
         * @function toJSON
         * @memberof realtime.UserDelta
         * @instance
         * @returns {Object.<string,*>} JSON object
         */
        UserDelta.prototype.toJSON = function() {
            return UserDelta.toObject(this, $protobuf.util.toJSONOptions);
        };

        /**
         * Gets the type url for UserDelta
         * @function getTypeUrl
         * @memberof realtime.UserDelta
         * @static
         * @param {string} [prefix] Custom type url prefix, defaults to `"type.googleapis.com"`
         * @returns {string} The type url
         */
        UserDelta.getTypeUrl = function(prefix) {
            if (prefix === $undefined)
                prefix = "type.googleapis.com";
            return prefix + "/realtime.UserDelta";
        };

        return UserDelta;
    })();

    realtime.UserStats = (function() {

        /**
         * Properties of a UserStats.
         * @typedef {Object} realtime.UserStats.$Properties
         * @property {string|null} [nickname] UserStats nickname
         * @property {number|Long|null} [clickCount] UserStats clickCount
         * @property {Array.<Uint8Array>} [$unknowns] Unknown fields preserved while decoding when enabled
         */

        /**
         * Properties of a UserStats.
         * @memberof realtime
         * @interface IUserStats
         * @augments realtime.UserStats.$Properties
         * @deprecated Use realtime.UserStats.$Properties instead.
         */

        /**
         * Shape of a UserStats.
         * @typedef {realtime.UserStats.$Properties} realtime.UserStats.$Shape
         */

        /**
         * Constructs a new UserStats.
         * @memberof realtime
         * @classdesc Represents a UserStats.
         * @constructor
         * @param {realtime.UserStats.$Properties=} [properties] Properties to set
         * @property {Array.<Uint8Array>} [$unknowns] Unknown fields preserved while decoding when enabled
         */
        const UserStats = function (properties) {
            if (properties)
                for (let keys = $Object.keys(properties), i = 0; i < keys.length; ++i)
                    if (properties[keys[i]] != null && keys[i] !== "__proto__")
                        this[keys[i]] = properties[keys[i]];
        };

        /**
         * UserStats nickname.
         * @member {string} nickname
         * @memberof realtime.UserStats
         * @instance
         */
        UserStats.prototype.nickname = "";

        /**
         * UserStats clickCount.
         * @member {number|Long} clickCount
         * @memberof realtime.UserStats
         * @instance
         */
        UserStats.prototype.clickCount = $util.Long ? $util.Long.fromBits(0,0,false) : 0;

        /**
         * Creates a new UserStats instance using the specified properties.
         * @function create
         * @memberof realtime.UserStats
         * @static
         * @param {realtime.UserStats.$Properties=} [properties] Properties to set
         * @returns {realtime.UserStats} UserStats instance
         * @type {{
         *   (properties: realtime.UserStats.$Shape): realtime.UserStats & realtime.UserStats.$Shape;
         *   (properties?: realtime.UserStats.$Properties): realtime.UserStats;
         * }}
         */
        UserStats.create = function(properties) {
            return new UserStats(properties);
        };

        /**
         * Encodes the specified UserStats message. Does not implicitly {@link realtime.UserStats.verify|verify} messages.
         * @function encode
         * @memberof realtime.UserStats
         * @static
         * @param {realtime.UserStats.$Properties} message UserStats message or plain object to encode
         * @param {$protobuf.Writer} [writer] Writer to encode to
         * @returns {$protobuf.Writer} Writer
         */
        UserStats.encode = function (message, writer, _depth) {
            if (!writer)
                writer = $Writer.create();
            if (_depth === $undefined)
                _depth = 0;
            if (_depth > $util.recursionLimit)
                throw $Error("max depth exceeded");
            if (message.nickname != null && $Object.hasOwnProperty.call(message, "nickname") && message.nickname !== "")
                writer.uint32(/* id 1, wireType 2 =*/10).string(message.nickname);
            if (message.clickCount != null && $Object.hasOwnProperty.call(message, "clickCount") && (typeof message.clickCount === "object" ? message.clickCount.low || message.clickCount.high : message.clickCount !== 0))
                writer.uint32(/* id 2, wireType 0 =*/16).int64(message.clickCount);
            if (message.$unknowns != null && $Object.hasOwnProperty.call(message, "$unknowns"))
                for (let i = 0; i < message.$unknowns.length; ++i)
                    writer.raw(message.$unknowns[i]);
            return writer;
        };

        /**
         * Encodes the specified UserStats message, length delimited. Does not implicitly {@link realtime.UserStats.verify|verify} messages.
         * @function encodeDelimited
         * @memberof realtime.UserStats
         * @static
         * @param {realtime.UserStats.$Properties} message UserStats message or plain object to encode
         * @param {$protobuf.Writer} [writer] Writer to encode to
         * @returns {$protobuf.Writer} Writer
         */
        UserStats.encodeDelimited = function(message, writer) {
            return this.encode(message, (writer || $Writer.create()).fork()).ldelim();
        };

        /**
         * Decodes a UserStats message from the specified reader or buffer.
         * @function decode
         * @memberof realtime.UserStats
         * @static
         * @param {$protobuf.Reader|Uint8Array} reader Reader or buffer to decode from
         * @param {number} [length] Message length if known beforehand
         * @returns {realtime.UserStats & realtime.UserStats.$Shape} UserStats
         * @throws {Error} If the payload is not a reader or valid buffer
         * @throws {$protobuf.util.ProtocolError} If required fields are missing
         */
        UserStats.decode = function (reader, length, _end, _depth, _target) {
            if (!(reader instanceof $Reader))
                reader = $Reader.create(reader);
            if (_depth === $undefined)
                _depth = 0;
            if (_depth > $Reader.recursionLimit)
                throw $Error("max depth exceeded");
            let end, message, value;
            if (length === $undefined)
                end = reader.len;
            else {
                end = reader.pos + length;
                if (end > reader.len)
                    throw $RangeError("index out of range");
                length = reader.len;
                reader.len = end;
            }
            message = _target || new $root.realtime.UserStats();
            while (reader.pos < end) {
                let start = reader.pos;
                let tag = reader.tag();
                if (tag === _end) {
                    _end = $undefined;
                    break;
                }
                let wireType = tag & 7;
                switch (tag >>>= 3) {
                case 1: {
                        if (wireType !== 2)
                            break;
                        if ((value = reader.stringVerify()).length)
                            message.nickname = value;
                        else
                            delete message.nickname;
                        continue;
                    }
                case 2: {
                        if (wireType !== 0)
                            break;
                        if (typeof (value = reader.int64()) === "object" ? value.low || value.high : value !== 0)
                            message.clickCount = value;
                        else
                            delete message.clickCount;
                        continue;
                    }
                }
                reader.skipType(wireType, _depth, tag);
                if (!reader.discardUnknown) {
                    $util.makeProp(message, "$unknowns", false);
                    (message.$unknowns || (message.$unknowns = [])).push(reader.raw(start, reader.pos));
                }
            }
            if (length !== $undefined) {
                if (reader.pos !== end)
                    throw $RangeError("index out of range");
                reader.len = length;
            }
            if (_end !== $undefined)
                throw $Error("missing end group");
            return message;
        };

        /**
         * Decodes a UserStats message from the specified reader or buffer, length delimited.
         * @function decodeDelimited
         * @memberof realtime.UserStats
         * @static
         * @param {$protobuf.Reader|Uint8Array} reader Reader or buffer to decode from
         * @returns {realtime.UserStats & realtime.UserStats.$Shape} UserStats
         * @throws {Error} If the payload is not a reader or valid buffer
         * @throws {$protobuf.util.ProtocolError} If required fields are missing
         */
        UserStats.decodeDelimited = function(reader) {
            if (!(reader instanceof $Reader))
                reader = new $Reader(reader);
            return this.decode(reader, reader.size());
        };

        /**
         * Verifies a UserStats message.
         * @function verify
         * @memberof realtime.UserStats
         * @static
         * @param {Object.<string,*>} message Plain object to verify
         * @returns {string|null} `null` if valid, otherwise the reason why it is not
         */
        UserStats.verify = function (message, _depth) {
            if (typeof message !== "object" || message === null)
                return "object expected";
            if (_depth === $undefined)
                _depth = 0;
            if (_depth > $util.recursionLimit)
                return "max depth exceeded";
            if (message.nickname != null && $Object.hasOwnProperty.call(message, "nickname"))
                if (!$util.isString(message.nickname))
                    return "nickname: string expected";
            if (message.clickCount != null && $Object.hasOwnProperty.call(message, "clickCount"))
                if (!$util.isInteger(message.clickCount) && !(message.clickCount && $util.isInteger(message.clickCount.low) && $util.isInteger(message.clickCount.high)))
                    return "clickCount: integer|Long expected";
            return null;
        };

        /**
         * Creates a UserStats message from a plain object. Also converts values to their respective internal types.
         * @function fromObject
         * @memberof realtime.UserStats
         * @static
         * @param {Object.<string,*>} object Plain object
         * @returns {realtime.UserStats} UserStats
         */
        UserStats.fromObject = function (object, _depth) {
            if (object instanceof $root.realtime.UserStats)
                return object;
            if (!$util.isObject(object))
                throw $TypeError(".realtime.UserStats: object expected");
            if (_depth === $undefined)
                _depth = 0;
            if (_depth > $util.recursionLimit)
                throw $Error("max depth exceeded");
            let message = new $root.realtime.UserStats();
            if (object.nickname != null)
                if (typeof object.nickname !== "string" || object.nickname.length)
                    message.nickname = $String(object.nickname);
            if (object.clickCount != null)
                if (typeof object.clickCount === "object" ? object.clickCount.low || object.clickCount.high : $Number(object.clickCount) !== 0)
                    if ($util.Long)
                        message.clickCount = $util.Long.fromValue(object.clickCount, false);
                    else if (typeof object.clickCount === "string")
                        message.clickCount = $parseInt(object.clickCount, 10);
                    else if (typeof object.clickCount === "number")
                        message.clickCount = object.clickCount;
                    else if (typeof object.clickCount === "object")
                        message.clickCount = new $util.LongBits(object.clickCount.low >>> 0, object.clickCount.high >>> 0).toNumber();
            return message;
        };

        /**
         * Creates a plain object from a UserStats message. Also converts values to other types if specified.
         * @function toObject
         * @memberof realtime.UserStats
         * @static
         * @param {realtime.UserStats} message UserStats
         * @param {$protobuf.IConversionOptions} [options] Conversion options
         * @returns {Object.<string,*>} Plain object
         */
        UserStats.toObject = function (message, options, _depth) {
            if (!options)
                options = {};
            if (_depth === $undefined)
                _depth = 0;
            if (_depth > $util.recursionLimit)
                throw $Error("max depth exceeded");
            let object = {};
            if (options.defaults) {
                object.nickname = "";
                if ($util.Long) {
                    let long = new $util.Long(0, 0, false);
                    object.clickCount = options.longs === $String ? long.toString() : options.longs === $Number ? long.toNumber() : typeof $BigInt !== "undefined" && options.longs === $BigInt ? long.toBigInt() : long;
                } else
                    object.clickCount = options.longs === $String ? "0" : typeof $BigInt !== "undefined" && options.longs === $BigInt ? $BigInt("0") : 0;
            }
            if (message.nickname != null && $Object.hasOwnProperty.call(message, "nickname"))
                object.nickname = message.nickname;
            if (message.clickCount != null && $Object.hasOwnProperty.call(message, "clickCount"))
                if (typeof $BigInt !== "undefined" && options.longs === $BigInt)
                    object.clickCount = typeof message.clickCount === "number" ? $BigInt(message.clickCount) : $util.Long.fromBits(message.clickCount.low >>> 0, message.clickCount.high >>> 0, false).toBigInt();
                else if (typeof message.clickCount === "number")
                    object.clickCount = options.longs === $String ? $String(message.clickCount) : message.clickCount;
                else
                    object.clickCount = options.longs === $String ? $util.Long.prototype.toString.call(message.clickCount) : options.longs === $Number ? new $util.LongBits(message.clickCount.low >>> 0, message.clickCount.high >>> 0).toNumber() : message.clickCount;
            return object;
        };

        /**
         * Converts this UserStats to JSON.
         * @function toJSON
         * @memberof realtime.UserStats
         * @instance
         * @returns {Object.<string,*>} JSON object
         */
        UserStats.prototype.toJSON = function() {
            return UserStats.toObject(this, $protobuf.util.toJSONOptions);
        };

        /**
         * Gets the type url for UserStats
         * @function getTypeUrl
         * @memberof realtime.UserStats
         * @static
         * @param {string} [prefix] Custom type url prefix, defaults to `"type.googleapis.com"`
         * @returns {string} The type url
         */
        UserStats.getTypeUrl = function(prefix) {
            if (prefix === $undefined)
                prefix = "type.googleapis.com";
            return prefix + "/realtime.UserStats";
        };

        return UserStats;
    })();

    realtime.LeaderboardEntry = (function() {

        /**
         * Properties of a LeaderboardEntry.
         * @typedef {Object} realtime.LeaderboardEntry.$Properties
         * @property {number|null} [rank] LeaderboardEntry rank
         * @property {string|null} [nickname] LeaderboardEntry nickname
         * @property {number|Long|null} [clickCount] LeaderboardEntry clickCount
         * @property {Array.<Uint8Array>} [$unknowns] Unknown fields preserved while decoding when enabled
         */

        /**
         * Properties of a LeaderboardEntry.
         * @memberof realtime
         * @interface ILeaderboardEntry
         * @augments realtime.LeaderboardEntry.$Properties
         * @deprecated Use realtime.LeaderboardEntry.$Properties instead.
         */

        /**
         * Shape of a LeaderboardEntry.
         * @typedef {realtime.LeaderboardEntry.$Properties} realtime.LeaderboardEntry.$Shape
         */

        /**
         * Constructs a new LeaderboardEntry.
         * @memberof realtime
         * @classdesc Represents a LeaderboardEntry.
         * @constructor
         * @param {realtime.LeaderboardEntry.$Properties=} [properties] Properties to set
         * @property {Array.<Uint8Array>} [$unknowns] Unknown fields preserved while decoding when enabled
         */
        const LeaderboardEntry = function (properties) {
            if (properties)
                for (let keys = $Object.keys(properties), i = 0; i < keys.length; ++i)
                    if (properties[keys[i]] != null && keys[i] !== "__proto__")
                        this[keys[i]] = properties[keys[i]];
        };

        /**
         * LeaderboardEntry rank.
         * @member {number} rank
         * @memberof realtime.LeaderboardEntry
         * @instance
         */
        LeaderboardEntry.prototype.rank = 0;

        /**
         * LeaderboardEntry nickname.
         * @member {string} nickname
         * @memberof realtime.LeaderboardEntry
         * @instance
         */
        LeaderboardEntry.prototype.nickname = "";

        /**
         * LeaderboardEntry clickCount.
         * @member {number|Long} clickCount
         * @memberof realtime.LeaderboardEntry
         * @instance
         */
        LeaderboardEntry.prototype.clickCount = $util.Long ? $util.Long.fromBits(0,0,false) : 0;

        /**
         * Creates a new LeaderboardEntry instance using the specified properties.
         * @function create
         * @memberof realtime.LeaderboardEntry
         * @static
         * @param {realtime.LeaderboardEntry.$Properties=} [properties] Properties to set
         * @returns {realtime.LeaderboardEntry} LeaderboardEntry instance
         * @type {{
         *   (properties: realtime.LeaderboardEntry.$Shape): realtime.LeaderboardEntry & realtime.LeaderboardEntry.$Shape;
         *   (properties?: realtime.LeaderboardEntry.$Properties): realtime.LeaderboardEntry;
         * }}
         */
        LeaderboardEntry.create = function(properties) {
            return new LeaderboardEntry(properties);
        };

        /**
         * Encodes the specified LeaderboardEntry message. Does not implicitly {@link realtime.LeaderboardEntry.verify|verify} messages.
         * @function encode
         * @memberof realtime.LeaderboardEntry
         * @static
         * @param {realtime.LeaderboardEntry.$Properties} message LeaderboardEntry message or plain object to encode
         * @param {$protobuf.Writer} [writer] Writer to encode to
         * @returns {$protobuf.Writer} Writer
         */
        LeaderboardEntry.encode = function (message, writer, _depth) {
            if (!writer)
                writer = $Writer.create();
            if (_depth === $undefined)
                _depth = 0;
            if (_depth > $util.recursionLimit)
                throw $Error("max depth exceeded");
            if (message.rank != null && $Object.hasOwnProperty.call(message, "rank") && message.rank !== 0)
                writer.uint32(/* id 1, wireType 0 =*/8).int32(message.rank);
            if (message.nickname != null && $Object.hasOwnProperty.call(message, "nickname") && message.nickname !== "")
                writer.uint32(/* id 2, wireType 2 =*/18).string(message.nickname);
            if (message.clickCount != null && $Object.hasOwnProperty.call(message, "clickCount") && (typeof message.clickCount === "object" ? message.clickCount.low || message.clickCount.high : message.clickCount !== 0))
                writer.uint32(/* id 3, wireType 0 =*/24).int64(message.clickCount);
            if (message.$unknowns != null && $Object.hasOwnProperty.call(message, "$unknowns"))
                for (let i = 0; i < message.$unknowns.length; ++i)
                    writer.raw(message.$unknowns[i]);
            return writer;
        };

        /**
         * Encodes the specified LeaderboardEntry message, length delimited. Does not implicitly {@link realtime.LeaderboardEntry.verify|verify} messages.
         * @function encodeDelimited
         * @memberof realtime.LeaderboardEntry
         * @static
         * @param {realtime.LeaderboardEntry.$Properties} message LeaderboardEntry message or plain object to encode
         * @param {$protobuf.Writer} [writer] Writer to encode to
         * @returns {$protobuf.Writer} Writer
         */
        LeaderboardEntry.encodeDelimited = function(message, writer) {
            return this.encode(message, (writer || $Writer.create()).fork()).ldelim();
        };

        /**
         * Decodes a LeaderboardEntry message from the specified reader or buffer.
         * @function decode
         * @memberof realtime.LeaderboardEntry
         * @static
         * @param {$protobuf.Reader|Uint8Array} reader Reader or buffer to decode from
         * @param {number} [length] Message length if known beforehand
         * @returns {realtime.LeaderboardEntry & realtime.LeaderboardEntry.$Shape} LeaderboardEntry
         * @throws {Error} If the payload is not a reader or valid buffer
         * @throws {$protobuf.util.ProtocolError} If required fields are missing
         */
        LeaderboardEntry.decode = function (reader, length, _end, _depth, _target) {
            if (!(reader instanceof $Reader))
                reader = $Reader.create(reader);
            if (_depth === $undefined)
                _depth = 0;
            if (_depth > $Reader.recursionLimit)
                throw $Error("max depth exceeded");
            let end, message, value;
            if (length === $undefined)
                end = reader.len;
            else {
                end = reader.pos + length;
                if (end > reader.len)
                    throw $RangeError("index out of range");
                length = reader.len;
                reader.len = end;
            }
            message = _target || new $root.realtime.LeaderboardEntry();
            while (reader.pos < end) {
                let start = reader.pos;
                let tag = reader.tag();
                if (tag === _end) {
                    _end = $undefined;
                    break;
                }
                let wireType = tag & 7;
                switch (tag >>>= 3) {
                case 1: {
                        if (wireType !== 0)
                            break;
                        if (value = reader.int32())
                            message.rank = value;
                        else
                            delete message.rank;
                        continue;
                    }
                case 2: {
                        if (wireType !== 2)
                            break;
                        if ((value = reader.stringVerify()).length)
                            message.nickname = value;
                        else
                            delete message.nickname;
                        continue;
                    }
                case 3: {
                        if (wireType !== 0)
                            break;
                        if (typeof (value = reader.int64()) === "object" ? value.low || value.high : value !== 0)
                            message.clickCount = value;
                        else
                            delete message.clickCount;
                        continue;
                    }
                }
                reader.skipType(wireType, _depth, tag);
                if (!reader.discardUnknown) {
                    $util.makeProp(message, "$unknowns", false);
                    (message.$unknowns || (message.$unknowns = [])).push(reader.raw(start, reader.pos));
                }
            }
            if (length !== $undefined) {
                if (reader.pos !== end)
                    throw $RangeError("index out of range");
                reader.len = length;
            }
            if (_end !== $undefined)
                throw $Error("missing end group");
            return message;
        };

        /**
         * Decodes a LeaderboardEntry message from the specified reader or buffer, length delimited.
         * @function decodeDelimited
         * @memberof realtime.LeaderboardEntry
         * @static
         * @param {$protobuf.Reader|Uint8Array} reader Reader or buffer to decode from
         * @returns {realtime.LeaderboardEntry & realtime.LeaderboardEntry.$Shape} LeaderboardEntry
         * @throws {Error} If the payload is not a reader or valid buffer
         * @throws {$protobuf.util.ProtocolError} If required fields are missing
         */
        LeaderboardEntry.decodeDelimited = function(reader) {
            if (!(reader instanceof $Reader))
                reader = new $Reader(reader);
            return this.decode(reader, reader.size());
        };

        /**
         * Verifies a LeaderboardEntry message.
         * @function verify
         * @memberof realtime.LeaderboardEntry
         * @static
         * @param {Object.<string,*>} message Plain object to verify
         * @returns {string|null} `null` if valid, otherwise the reason why it is not
         */
        LeaderboardEntry.verify = function (message, _depth) {
            if (typeof message !== "object" || message === null)
                return "object expected";
            if (_depth === $undefined)
                _depth = 0;
            if (_depth > $util.recursionLimit)
                return "max depth exceeded";
            if (message.rank != null && $Object.hasOwnProperty.call(message, "rank"))
                if (!$util.isInteger(message.rank))
                    return "rank: integer expected";
            if (message.nickname != null && $Object.hasOwnProperty.call(message, "nickname"))
                if (!$util.isString(message.nickname))
                    return "nickname: string expected";
            if (message.clickCount != null && $Object.hasOwnProperty.call(message, "clickCount"))
                if (!$util.isInteger(message.clickCount) && !(message.clickCount && $util.isInteger(message.clickCount.low) && $util.isInteger(message.clickCount.high)))
                    return "clickCount: integer|Long expected";
            return null;
        };

        /**
         * Creates a LeaderboardEntry message from a plain object. Also converts values to their respective internal types.
         * @function fromObject
         * @memberof realtime.LeaderboardEntry
         * @static
         * @param {Object.<string,*>} object Plain object
         * @returns {realtime.LeaderboardEntry} LeaderboardEntry
         */
        LeaderboardEntry.fromObject = function (object, _depth) {
            if (object instanceof $root.realtime.LeaderboardEntry)
                return object;
            if (!$util.isObject(object))
                throw $TypeError(".realtime.LeaderboardEntry: object expected");
            if (_depth === $undefined)
                _depth = 0;
            if (_depth > $util.recursionLimit)
                throw $Error("max depth exceeded");
            let message = new $root.realtime.LeaderboardEntry();
            if (object.rank != null)
                if ($Number(object.rank) !== 0)
                    message.rank = object.rank | 0;
            if (object.nickname != null)
                if (typeof object.nickname !== "string" || object.nickname.length)
                    message.nickname = $String(object.nickname);
            if (object.clickCount != null)
                if (typeof object.clickCount === "object" ? object.clickCount.low || object.clickCount.high : $Number(object.clickCount) !== 0)
                    if ($util.Long)
                        message.clickCount = $util.Long.fromValue(object.clickCount, false);
                    else if (typeof object.clickCount === "string")
                        message.clickCount = $parseInt(object.clickCount, 10);
                    else if (typeof object.clickCount === "number")
                        message.clickCount = object.clickCount;
                    else if (typeof object.clickCount === "object")
                        message.clickCount = new $util.LongBits(object.clickCount.low >>> 0, object.clickCount.high >>> 0).toNumber();
            return message;
        };

        /**
         * Creates a plain object from a LeaderboardEntry message. Also converts values to other types if specified.
         * @function toObject
         * @memberof realtime.LeaderboardEntry
         * @static
         * @param {realtime.LeaderboardEntry} message LeaderboardEntry
         * @param {$protobuf.IConversionOptions} [options] Conversion options
         * @returns {Object.<string,*>} Plain object
         */
        LeaderboardEntry.toObject = function (message, options, _depth) {
            if (!options)
                options = {};
            if (_depth === $undefined)
                _depth = 0;
            if (_depth > $util.recursionLimit)
                throw $Error("max depth exceeded");
            let object = {};
            if (options.defaults) {
                object.rank = 0;
                object.nickname = "";
                if ($util.Long) {
                    let long = new $util.Long(0, 0, false);
                    object.clickCount = options.longs === $String ? long.toString() : options.longs === $Number ? long.toNumber() : typeof $BigInt !== "undefined" && options.longs === $BigInt ? long.toBigInt() : long;
                } else
                    object.clickCount = options.longs === $String ? "0" : typeof $BigInt !== "undefined" && options.longs === $BigInt ? $BigInt("0") : 0;
            }
            if (message.rank != null && $Object.hasOwnProperty.call(message, "rank"))
                object.rank = message.rank;
            if (message.nickname != null && $Object.hasOwnProperty.call(message, "nickname"))
                object.nickname = message.nickname;
            if (message.clickCount != null && $Object.hasOwnProperty.call(message, "clickCount"))
                if (typeof $BigInt !== "undefined" && options.longs === $BigInt)
                    object.clickCount = typeof message.clickCount === "number" ? $BigInt(message.clickCount) : $util.Long.fromBits(message.clickCount.low >>> 0, message.clickCount.high >>> 0, false).toBigInt();
                else if (typeof message.clickCount === "number")
                    object.clickCount = options.longs === $String ? $String(message.clickCount) : message.clickCount;
                else
                    object.clickCount = options.longs === $String ? $util.Long.prototype.toString.call(message.clickCount) : options.longs === $Number ? new $util.LongBits(message.clickCount.low >>> 0, message.clickCount.high >>> 0).toNumber() : message.clickCount;
            return object;
        };

        /**
         * Converts this LeaderboardEntry to JSON.
         * @function toJSON
         * @memberof realtime.LeaderboardEntry
         * @instance
         * @returns {Object.<string,*>} JSON object
         */
        LeaderboardEntry.prototype.toJSON = function() {
            return LeaderboardEntry.toObject(this, $protobuf.util.toJSONOptions);
        };

        /**
         * Gets the type url for LeaderboardEntry
         * @function getTypeUrl
         * @memberof realtime.LeaderboardEntry
         * @static
         * @param {string} [prefix] Custom type url prefix, defaults to `"type.googleapis.com"`
         * @returns {string} The type url
         */
        LeaderboardEntry.getTypeUrl = function(prefix) {
            if (prefix === $undefined)
                prefix = "type.googleapis.com";
            return prefix + "/realtime.LeaderboardEntry";
        };

        return LeaderboardEntry;
    })();

    realtime.BossPart = (function() {

        /**
         * Properties of a BossPart.
         * @typedef {Object} realtime.BossPart.$Properties
         * @property {number|null} [x] BossPart x
         * @property {number|null} [y] BossPart y
         * @property {string|null} [type] BossPart type
         * @property {string|null} [damageAffinity] BossPart damageAffinity
         * @property {string|null} [displayName] BossPart displayName
         * @property {string|null} [imagePath] BossPart imagePath
         * @property {number|Long|null} [maxHp] BossPart maxHp
         * @property {number|Long|null} [currentHp] BossPart currentHp
         * @property {number|Long|null} [armor] BossPart armor
         * @property {boolean|null} [alive] BossPart alive
         * @property {Array.<Uint8Array>} [$unknowns] Unknown fields preserved while decoding when enabled
         */

        /**
         * Properties of a BossPart.
         * @memberof realtime
         * @interface IBossPart
         * @augments realtime.BossPart.$Properties
         * @deprecated Use realtime.BossPart.$Properties instead.
         */

        /**
         * Shape of a BossPart.
         * @typedef {realtime.BossPart.$Properties} realtime.BossPart.$Shape
         */

        /**
         * Constructs a new BossPart.
         * @memberof realtime
         * @classdesc Represents a BossPart.
         * @constructor
         * @param {realtime.BossPart.$Properties=} [properties] Properties to set
         * @property {Array.<Uint8Array>} [$unknowns] Unknown fields preserved while decoding when enabled
         */
        const BossPart = function (properties) {
            if (properties)
                for (let keys = $Object.keys(properties), i = 0; i < keys.length; ++i)
                    if (properties[keys[i]] != null && keys[i] !== "__proto__")
                        this[keys[i]] = properties[keys[i]];
        };

        /**
         * BossPart x.
         * @member {number} x
         * @memberof realtime.BossPart
         * @instance
         */
        BossPart.prototype.x = 0;

        /**
         * BossPart y.
         * @member {number} y
         * @memberof realtime.BossPart
         * @instance
         */
        BossPart.prototype.y = 0;

        /**
         * BossPart type.
         * @member {string} type
         * @memberof realtime.BossPart
         * @instance
         */
        BossPart.prototype.type = "";

        /**
         * BossPart damageAffinity.
         * @member {string} damageAffinity
         * @memberof realtime.BossPart
         * @instance
         */
        BossPart.prototype.damageAffinity = "";

        /**
         * BossPart displayName.
         * @member {string} displayName
         * @memberof realtime.BossPart
         * @instance
         */
        BossPart.prototype.displayName = "";

        /**
         * BossPart imagePath.
         * @member {string} imagePath
         * @memberof realtime.BossPart
         * @instance
         */
        BossPart.prototype.imagePath = "";

        /**
         * BossPart maxHp.
         * @member {number|Long} maxHp
         * @memberof realtime.BossPart
         * @instance
         */
        BossPart.prototype.maxHp = $util.Long ? $util.Long.fromBits(0,0,false) : 0;

        /**
         * BossPart currentHp.
         * @member {number|Long} currentHp
         * @memberof realtime.BossPart
         * @instance
         */
        BossPart.prototype.currentHp = $util.Long ? $util.Long.fromBits(0,0,false) : 0;

        /**
         * BossPart armor.
         * @member {number|Long} armor
         * @memberof realtime.BossPart
         * @instance
         */
        BossPart.prototype.armor = $util.Long ? $util.Long.fromBits(0,0,false) : 0;

        /**
         * BossPart alive.
         * @member {boolean} alive
         * @memberof realtime.BossPart
         * @instance
         */
        BossPart.prototype.alive = false;

        /**
         * Creates a new BossPart instance using the specified properties.
         * @function create
         * @memberof realtime.BossPart
         * @static
         * @param {realtime.BossPart.$Properties=} [properties] Properties to set
         * @returns {realtime.BossPart} BossPart instance
         * @type {{
         *   (properties: realtime.BossPart.$Shape): realtime.BossPart & realtime.BossPart.$Shape;
         *   (properties?: realtime.BossPart.$Properties): realtime.BossPart;
         * }}
         */
        BossPart.create = function(properties) {
            return new BossPart(properties);
        };

        /**
         * Encodes the specified BossPart message. Does not implicitly {@link realtime.BossPart.verify|verify} messages.
         * @function encode
         * @memberof realtime.BossPart
         * @static
         * @param {realtime.BossPart.$Properties} message BossPart message or plain object to encode
         * @param {$protobuf.Writer} [writer] Writer to encode to
         * @returns {$protobuf.Writer} Writer
         */
        BossPart.encode = function (message, writer, _depth) {
            if (!writer)
                writer = $Writer.create();
            if (_depth === $undefined)
                _depth = 0;
            if (_depth > $util.recursionLimit)
                throw $Error("max depth exceeded");
            if (message.x != null && $Object.hasOwnProperty.call(message, "x") && message.x !== 0)
                writer.uint32(/* id 1, wireType 0 =*/8).int32(message.x);
            if (message.y != null && $Object.hasOwnProperty.call(message, "y") && message.y !== 0)
                writer.uint32(/* id 2, wireType 0 =*/16).int32(message.y);
            if (message.type != null && $Object.hasOwnProperty.call(message, "type") && message.type !== "")
                writer.uint32(/* id 3, wireType 2 =*/26).string(message.type);
            if (message.damageAffinity != null && $Object.hasOwnProperty.call(message, "damageAffinity") && message.damageAffinity !== "")
                writer.uint32(/* id 4, wireType 2 =*/34).string(message.damageAffinity);
            if (message.displayName != null && $Object.hasOwnProperty.call(message, "displayName") && message.displayName !== "")
                writer.uint32(/* id 5, wireType 2 =*/42).string(message.displayName);
            if (message.imagePath != null && $Object.hasOwnProperty.call(message, "imagePath") && message.imagePath !== "")
                writer.uint32(/* id 6, wireType 2 =*/50).string(message.imagePath);
            if (message.maxHp != null && $Object.hasOwnProperty.call(message, "maxHp") && (typeof message.maxHp === "object" ? message.maxHp.low || message.maxHp.high : message.maxHp !== 0))
                writer.uint32(/* id 7, wireType 0 =*/56).int64(message.maxHp);
            if (message.currentHp != null && $Object.hasOwnProperty.call(message, "currentHp") && (typeof message.currentHp === "object" ? message.currentHp.low || message.currentHp.high : message.currentHp !== 0))
                writer.uint32(/* id 8, wireType 0 =*/64).int64(message.currentHp);
            if (message.armor != null && $Object.hasOwnProperty.call(message, "armor") && (typeof message.armor === "object" ? message.armor.low || message.armor.high : message.armor !== 0))
                writer.uint32(/* id 9, wireType 0 =*/72).int64(message.armor);
            if (message.alive != null && $Object.hasOwnProperty.call(message, "alive") && message.alive !== false)
                writer.uint32(/* id 10, wireType 0 =*/80).bool(message.alive);
            if (message.$unknowns != null && $Object.hasOwnProperty.call(message, "$unknowns"))
                for (let i = 0; i < message.$unknowns.length; ++i)
                    writer.raw(message.$unknowns[i]);
            return writer;
        };

        /**
         * Encodes the specified BossPart message, length delimited. Does not implicitly {@link realtime.BossPart.verify|verify} messages.
         * @function encodeDelimited
         * @memberof realtime.BossPart
         * @static
         * @param {realtime.BossPart.$Properties} message BossPart message or plain object to encode
         * @param {$protobuf.Writer} [writer] Writer to encode to
         * @returns {$protobuf.Writer} Writer
         */
        BossPart.encodeDelimited = function(message, writer) {
            return this.encode(message, (writer || $Writer.create()).fork()).ldelim();
        };

        /**
         * Decodes a BossPart message from the specified reader or buffer.
         * @function decode
         * @memberof realtime.BossPart
         * @static
         * @param {$protobuf.Reader|Uint8Array} reader Reader or buffer to decode from
         * @param {number} [length] Message length if known beforehand
         * @returns {realtime.BossPart & realtime.BossPart.$Shape} BossPart
         * @throws {Error} If the payload is not a reader or valid buffer
         * @throws {$protobuf.util.ProtocolError} If required fields are missing
         */
        BossPart.decode = function (reader, length, _end, _depth, _target) {
            if (!(reader instanceof $Reader))
                reader = $Reader.create(reader);
            if (_depth === $undefined)
                _depth = 0;
            if (_depth > $Reader.recursionLimit)
                throw $Error("max depth exceeded");
            let end, message, value;
            if (length === $undefined)
                end = reader.len;
            else {
                end = reader.pos + length;
                if (end > reader.len)
                    throw $RangeError("index out of range");
                length = reader.len;
                reader.len = end;
            }
            message = _target || new $root.realtime.BossPart();
            while (reader.pos < end) {
                let start = reader.pos;
                let tag = reader.tag();
                if (tag === _end) {
                    _end = $undefined;
                    break;
                }
                let wireType = tag & 7;
                switch (tag >>>= 3) {
                case 1: {
                        if (wireType !== 0)
                            break;
                        if (value = reader.int32())
                            message.x = value;
                        else
                            delete message.x;
                        continue;
                    }
                case 2: {
                        if (wireType !== 0)
                            break;
                        if (value = reader.int32())
                            message.y = value;
                        else
                            delete message.y;
                        continue;
                    }
                case 3: {
                        if (wireType !== 2)
                            break;
                        if ((value = reader.stringVerify()).length)
                            message.type = value;
                        else
                            delete message.type;
                        continue;
                    }
                case 4: {
                        if (wireType !== 2)
                            break;
                        if ((value = reader.stringVerify()).length)
                            message.damageAffinity = value;
                        else
                            delete message.damageAffinity;
                        continue;
                    }
                case 5: {
                        if (wireType !== 2)
                            break;
                        if ((value = reader.stringVerify()).length)
                            message.displayName = value;
                        else
                            delete message.displayName;
                        continue;
                    }
                case 6: {
                        if (wireType !== 2)
                            break;
                        if ((value = reader.stringVerify()).length)
                            message.imagePath = value;
                        else
                            delete message.imagePath;
                        continue;
                    }
                case 7: {
                        if (wireType !== 0)
                            break;
                        if (typeof (value = reader.int64()) === "object" ? value.low || value.high : value !== 0)
                            message.maxHp = value;
                        else
                            delete message.maxHp;
                        continue;
                    }
                case 8: {
                        if (wireType !== 0)
                            break;
                        if (typeof (value = reader.int64()) === "object" ? value.low || value.high : value !== 0)
                            message.currentHp = value;
                        else
                            delete message.currentHp;
                        continue;
                    }
                case 9: {
                        if (wireType !== 0)
                            break;
                        if (typeof (value = reader.int64()) === "object" ? value.low || value.high : value !== 0)
                            message.armor = value;
                        else
                            delete message.armor;
                        continue;
                    }
                case 10: {
                        if (wireType !== 0)
                            break;
                        if (value = reader.bool())
                            message.alive = value;
                        else
                            delete message.alive;
                        continue;
                    }
                }
                reader.skipType(wireType, _depth, tag);
                if (!reader.discardUnknown) {
                    $util.makeProp(message, "$unknowns", false);
                    (message.$unknowns || (message.$unknowns = [])).push(reader.raw(start, reader.pos));
                }
            }
            if (length !== $undefined) {
                if (reader.pos !== end)
                    throw $RangeError("index out of range");
                reader.len = length;
            }
            if (_end !== $undefined)
                throw $Error("missing end group");
            return message;
        };

        /**
         * Decodes a BossPart message from the specified reader or buffer, length delimited.
         * @function decodeDelimited
         * @memberof realtime.BossPart
         * @static
         * @param {$protobuf.Reader|Uint8Array} reader Reader or buffer to decode from
         * @returns {realtime.BossPart & realtime.BossPart.$Shape} BossPart
         * @throws {Error} If the payload is not a reader or valid buffer
         * @throws {$protobuf.util.ProtocolError} If required fields are missing
         */
        BossPart.decodeDelimited = function(reader) {
            if (!(reader instanceof $Reader))
                reader = new $Reader(reader);
            return this.decode(reader, reader.size());
        };

        /**
         * Verifies a BossPart message.
         * @function verify
         * @memberof realtime.BossPart
         * @static
         * @param {Object.<string,*>} message Plain object to verify
         * @returns {string|null} `null` if valid, otherwise the reason why it is not
         */
        BossPart.verify = function (message, _depth) {
            if (typeof message !== "object" || message === null)
                return "object expected";
            if (_depth === $undefined)
                _depth = 0;
            if (_depth > $util.recursionLimit)
                return "max depth exceeded";
            if (message.x != null && $Object.hasOwnProperty.call(message, "x"))
                if (!$util.isInteger(message.x))
                    return "x: integer expected";
            if (message.y != null && $Object.hasOwnProperty.call(message, "y"))
                if (!$util.isInteger(message.y))
                    return "y: integer expected";
            if (message.type != null && $Object.hasOwnProperty.call(message, "type"))
                if (!$util.isString(message.type))
                    return "type: string expected";
            if (message.damageAffinity != null && $Object.hasOwnProperty.call(message, "damageAffinity"))
                if (!$util.isString(message.damageAffinity))
                    return "damageAffinity: string expected";
            if (message.displayName != null && $Object.hasOwnProperty.call(message, "displayName"))
                if (!$util.isString(message.displayName))
                    return "displayName: string expected";
            if (message.imagePath != null && $Object.hasOwnProperty.call(message, "imagePath"))
                if (!$util.isString(message.imagePath))
                    return "imagePath: string expected";
            if (message.maxHp != null && $Object.hasOwnProperty.call(message, "maxHp"))
                if (!$util.isInteger(message.maxHp) && !(message.maxHp && $util.isInteger(message.maxHp.low) && $util.isInteger(message.maxHp.high)))
                    return "maxHp: integer|Long expected";
            if (message.currentHp != null && $Object.hasOwnProperty.call(message, "currentHp"))
                if (!$util.isInteger(message.currentHp) && !(message.currentHp && $util.isInteger(message.currentHp.low) && $util.isInteger(message.currentHp.high)))
                    return "currentHp: integer|Long expected";
            if (message.armor != null && $Object.hasOwnProperty.call(message, "armor"))
                if (!$util.isInteger(message.armor) && !(message.armor && $util.isInteger(message.armor.low) && $util.isInteger(message.armor.high)))
                    return "armor: integer|Long expected";
            if (message.alive != null && $Object.hasOwnProperty.call(message, "alive"))
                if (typeof message.alive !== "boolean")
                    return "alive: boolean expected";
            return null;
        };

        /**
         * Creates a BossPart message from a plain object. Also converts values to their respective internal types.
         * @function fromObject
         * @memberof realtime.BossPart
         * @static
         * @param {Object.<string,*>} object Plain object
         * @returns {realtime.BossPart} BossPart
         */
        BossPart.fromObject = function (object, _depth) {
            if (object instanceof $root.realtime.BossPart)
                return object;
            if (!$util.isObject(object))
                throw $TypeError(".realtime.BossPart: object expected");
            if (_depth === $undefined)
                _depth = 0;
            if (_depth > $util.recursionLimit)
                throw $Error("max depth exceeded");
            let message = new $root.realtime.BossPart();
            if (object.x != null)
                if ($Number(object.x) !== 0)
                    message.x = object.x | 0;
            if (object.y != null)
                if ($Number(object.y) !== 0)
                    message.y = object.y | 0;
            if (object.type != null)
                if (typeof object.type !== "string" || object.type.length)
                    message.type = $String(object.type);
            if (object.damageAffinity != null)
                if (typeof object.damageAffinity !== "string" || object.damageAffinity.length)
                    message.damageAffinity = $String(object.damageAffinity);
            if (object.displayName != null)
                if (typeof object.displayName !== "string" || object.displayName.length)
                    message.displayName = $String(object.displayName);
            if (object.imagePath != null)
                if (typeof object.imagePath !== "string" || object.imagePath.length)
                    message.imagePath = $String(object.imagePath);
            if (object.maxHp != null)
                if (typeof object.maxHp === "object" ? object.maxHp.low || object.maxHp.high : $Number(object.maxHp) !== 0)
                    if ($util.Long)
                        message.maxHp = $util.Long.fromValue(object.maxHp, false);
                    else if (typeof object.maxHp === "string")
                        message.maxHp = $parseInt(object.maxHp, 10);
                    else if (typeof object.maxHp === "number")
                        message.maxHp = object.maxHp;
                    else if (typeof object.maxHp === "object")
                        message.maxHp = new $util.LongBits(object.maxHp.low >>> 0, object.maxHp.high >>> 0).toNumber();
            if (object.currentHp != null)
                if (typeof object.currentHp === "object" ? object.currentHp.low || object.currentHp.high : $Number(object.currentHp) !== 0)
                    if ($util.Long)
                        message.currentHp = $util.Long.fromValue(object.currentHp, false);
                    else if (typeof object.currentHp === "string")
                        message.currentHp = $parseInt(object.currentHp, 10);
                    else if (typeof object.currentHp === "number")
                        message.currentHp = object.currentHp;
                    else if (typeof object.currentHp === "object")
                        message.currentHp = new $util.LongBits(object.currentHp.low >>> 0, object.currentHp.high >>> 0).toNumber();
            if (object.armor != null)
                if (typeof object.armor === "object" ? object.armor.low || object.armor.high : $Number(object.armor) !== 0)
                    if ($util.Long)
                        message.armor = $util.Long.fromValue(object.armor, false);
                    else if (typeof object.armor === "string")
                        message.armor = $parseInt(object.armor, 10);
                    else if (typeof object.armor === "number")
                        message.armor = object.armor;
                    else if (typeof object.armor === "object")
                        message.armor = new $util.LongBits(object.armor.low >>> 0, object.armor.high >>> 0).toNumber();
            if (object.alive != null)
                if (object.alive)
                    message.alive = $Boolean(object.alive);
            return message;
        };

        /**
         * Creates a plain object from a BossPart message. Also converts values to other types if specified.
         * @function toObject
         * @memberof realtime.BossPart
         * @static
         * @param {realtime.BossPart} message BossPart
         * @param {$protobuf.IConversionOptions} [options] Conversion options
         * @returns {Object.<string,*>} Plain object
         */
        BossPart.toObject = function (message, options, _depth) {
            if (!options)
                options = {};
            if (_depth === $undefined)
                _depth = 0;
            if (_depth > $util.recursionLimit)
                throw $Error("max depth exceeded");
            let object = {};
            if (options.defaults) {
                object.x = 0;
                object.y = 0;
                object.type = "";
                object.damageAffinity = "";
                object.displayName = "";
                object.imagePath = "";
                if ($util.Long) {
                    let long = new $util.Long(0, 0, false);
                    object.maxHp = options.longs === $String ? long.toString() : options.longs === $Number ? long.toNumber() : typeof $BigInt !== "undefined" && options.longs === $BigInt ? long.toBigInt() : long;
                } else
                    object.maxHp = options.longs === $String ? "0" : typeof $BigInt !== "undefined" && options.longs === $BigInt ? $BigInt("0") : 0;
                if ($util.Long) {
                    let long = new $util.Long(0, 0, false);
                    object.currentHp = options.longs === $String ? long.toString() : options.longs === $Number ? long.toNumber() : typeof $BigInt !== "undefined" && options.longs === $BigInt ? long.toBigInt() : long;
                } else
                    object.currentHp = options.longs === $String ? "0" : typeof $BigInt !== "undefined" && options.longs === $BigInt ? $BigInt("0") : 0;
                if ($util.Long) {
                    let long = new $util.Long(0, 0, false);
                    object.armor = options.longs === $String ? long.toString() : options.longs === $Number ? long.toNumber() : typeof $BigInt !== "undefined" && options.longs === $BigInt ? long.toBigInt() : long;
                } else
                    object.armor = options.longs === $String ? "0" : typeof $BigInt !== "undefined" && options.longs === $BigInt ? $BigInt("0") : 0;
                object.alive = false;
            }
            if (message.x != null && $Object.hasOwnProperty.call(message, "x"))
                object.x = message.x;
            if (message.y != null && $Object.hasOwnProperty.call(message, "y"))
                object.y = message.y;
            if (message.type != null && $Object.hasOwnProperty.call(message, "type"))
                object.type = message.type;
            if (message.damageAffinity != null && $Object.hasOwnProperty.call(message, "damageAffinity"))
                object.damageAffinity = message.damageAffinity;
            if (message.displayName != null && $Object.hasOwnProperty.call(message, "displayName"))
                object.displayName = message.displayName;
            if (message.imagePath != null && $Object.hasOwnProperty.call(message, "imagePath"))
                object.imagePath = message.imagePath;
            if (message.maxHp != null && $Object.hasOwnProperty.call(message, "maxHp"))
                if (typeof $BigInt !== "undefined" && options.longs === $BigInt)
                    object.maxHp = typeof message.maxHp === "number" ? $BigInt(message.maxHp) : $util.Long.fromBits(message.maxHp.low >>> 0, message.maxHp.high >>> 0, false).toBigInt();
                else if (typeof message.maxHp === "number")
                    object.maxHp = options.longs === $String ? $String(message.maxHp) : message.maxHp;
                else
                    object.maxHp = options.longs === $String ? $util.Long.prototype.toString.call(message.maxHp) : options.longs === $Number ? new $util.LongBits(message.maxHp.low >>> 0, message.maxHp.high >>> 0).toNumber() : message.maxHp;
            if (message.currentHp != null && $Object.hasOwnProperty.call(message, "currentHp"))
                if (typeof $BigInt !== "undefined" && options.longs === $BigInt)
                    object.currentHp = typeof message.currentHp === "number" ? $BigInt(message.currentHp) : $util.Long.fromBits(message.currentHp.low >>> 0, message.currentHp.high >>> 0, false).toBigInt();
                else if (typeof message.currentHp === "number")
                    object.currentHp = options.longs === $String ? $String(message.currentHp) : message.currentHp;
                else
                    object.currentHp = options.longs === $String ? $util.Long.prototype.toString.call(message.currentHp) : options.longs === $Number ? new $util.LongBits(message.currentHp.low >>> 0, message.currentHp.high >>> 0).toNumber() : message.currentHp;
            if (message.armor != null && $Object.hasOwnProperty.call(message, "armor"))
                if (typeof $BigInt !== "undefined" && options.longs === $BigInt)
                    object.armor = typeof message.armor === "number" ? $BigInt(message.armor) : $util.Long.fromBits(message.armor.low >>> 0, message.armor.high >>> 0, false).toBigInt();
                else if (typeof message.armor === "number")
                    object.armor = options.longs === $String ? $String(message.armor) : message.armor;
                else
                    object.armor = options.longs === $String ? $util.Long.prototype.toString.call(message.armor) : options.longs === $Number ? new $util.LongBits(message.armor.low >>> 0, message.armor.high >>> 0).toNumber() : message.armor;
            if (message.alive != null && $Object.hasOwnProperty.call(message, "alive"))
                object.alive = message.alive;
            return object;
        };

        /**
         * Converts this BossPart to JSON.
         * @function toJSON
         * @memberof realtime.BossPart
         * @instance
         * @returns {Object.<string,*>} JSON object
         */
        BossPart.prototype.toJSON = function() {
            return BossPart.toObject(this, $protobuf.util.toJSONOptions);
        };

        /**
         * Gets the type url for BossPart
         * @function getTypeUrl
         * @memberof realtime.BossPart
         * @static
         * @param {string} [prefix] Custom type url prefix, defaults to `"type.googleapis.com"`
         * @returns {string} The type url
         */
        BossPart.getTypeUrl = function(prefix) {
            if (prefix === $undefined)
                prefix = "type.googleapis.com";
            return prefix + "/realtime.BossPart";
        };

        return BossPart;
    })();

    realtime.Boss = (function() {

        /**
         * Properties of a Boss.
         * @typedef {Object} realtime.Boss.$Properties
         * @property {string|null} [id] Boss id
         * @property {string|null} [templateId] Boss templateId
         * @property {string|null} [roomId] Boss roomId
         * @property {string|null} [queueId] Boss queueId
         * @property {string|null} [name] Boss name
         * @property {string|null} [status] Boss status
         * @property {number|Long|null} [maxHp] Boss maxHp
         * @property {number|Long|null} [currentHp] Boss currentHp
         * @property {number|Long|null} [goldOnKill] Boss goldOnKill
         * @property {number|Long|null} [stoneOnKill] Boss stoneOnKill
         * @property {number|Long|null} [talentPointsOnKill] Boss talentPointsOnKill
         * @property {Array.<realtime.BossPart.$Properties>|null} [parts] Boss parts
         * @property {number|Long|null} [startedAt] Boss startedAt
         * @property {number|Long|null} [defeatedAt] Boss defeatedAt
         * @property {Array.<Uint8Array>} [$unknowns] Unknown fields preserved while decoding when enabled
         */

        /**
         * Properties of a Boss.
         * @memberof realtime
         * @interface IBoss
         * @augments realtime.Boss.$Properties
         * @deprecated Use realtime.Boss.$Properties instead.
         */

        /**
         * Shape of a Boss.
         * @typedef {realtime.Boss.$Properties} realtime.Boss.$Shape
         */

        /**
         * Constructs a new Boss.
         * @memberof realtime
         * @classdesc Represents a Boss.
         * @constructor
         * @param {realtime.Boss.$Properties=} [properties] Properties to set
         * @property {Array.<Uint8Array>} [$unknowns] Unknown fields preserved while decoding when enabled
         */
        const Boss = function (properties) {
            this.parts = [];
            if (properties)
                for (let keys = $Object.keys(properties), i = 0; i < keys.length; ++i)
                    if (properties[keys[i]] != null && keys[i] !== "__proto__")
                        this[keys[i]] = properties[keys[i]];
        };

        /**
         * Boss id.
         * @member {string} id
         * @memberof realtime.Boss
         * @instance
         */
        Boss.prototype.id = "";

        /**
         * Boss templateId.
         * @member {string} templateId
         * @memberof realtime.Boss
         * @instance
         */
        Boss.prototype.templateId = "";

        /**
         * Boss roomId.
         * @member {string} roomId
         * @memberof realtime.Boss
         * @instance
         */
        Boss.prototype.roomId = "";

        /**
         * Boss queueId.
         * @member {string} queueId
         * @memberof realtime.Boss
         * @instance
         */
        Boss.prototype.queueId = "";

        /**
         * Boss name.
         * @member {string} name
         * @memberof realtime.Boss
         * @instance
         */
        Boss.prototype.name = "";

        /**
         * Boss status.
         * @member {string} status
         * @memberof realtime.Boss
         * @instance
         */
        Boss.prototype.status = "";

        /**
         * Boss maxHp.
         * @member {number|Long} maxHp
         * @memberof realtime.Boss
         * @instance
         */
        Boss.prototype.maxHp = $util.Long ? $util.Long.fromBits(0,0,false) : 0;

        /**
         * Boss currentHp.
         * @member {number|Long} currentHp
         * @memberof realtime.Boss
         * @instance
         */
        Boss.prototype.currentHp = $util.Long ? $util.Long.fromBits(0,0,false) : 0;

        /**
         * Boss goldOnKill.
         * @member {number|Long} goldOnKill
         * @memberof realtime.Boss
         * @instance
         */
        Boss.prototype.goldOnKill = $util.Long ? $util.Long.fromBits(0,0,false) : 0;

        /**
         * Boss stoneOnKill.
         * @member {number|Long} stoneOnKill
         * @memberof realtime.Boss
         * @instance
         */
        Boss.prototype.stoneOnKill = $util.Long ? $util.Long.fromBits(0,0,false) : 0;

        /**
         * Boss talentPointsOnKill.
         * @member {number|Long} talentPointsOnKill
         * @memberof realtime.Boss
         * @instance
         */
        Boss.prototype.talentPointsOnKill = $util.Long ? $util.Long.fromBits(0,0,false) : 0;

        /**
         * Boss parts.
         * @member {Array.<realtime.BossPart.$Properties>} parts
         * @memberof realtime.Boss
         * @instance
         */
        Boss.prototype.parts = $util.emptyArray;

        /**
         * Boss startedAt.
         * @member {number|Long} startedAt
         * @memberof realtime.Boss
         * @instance
         */
        Boss.prototype.startedAt = $util.Long ? $util.Long.fromBits(0,0,false) : 0;

        /**
         * Boss defeatedAt.
         * @member {number|Long} defeatedAt
         * @memberof realtime.Boss
         * @instance
         */
        Boss.prototype.defeatedAt = $util.Long ? $util.Long.fromBits(0,0,false) : 0;

        /**
         * Creates a new Boss instance using the specified properties.
         * @function create
         * @memberof realtime.Boss
         * @static
         * @param {realtime.Boss.$Properties=} [properties] Properties to set
         * @returns {realtime.Boss} Boss instance
         * @type {{
         *   (properties: realtime.Boss.$Shape): realtime.Boss & realtime.Boss.$Shape;
         *   (properties?: realtime.Boss.$Properties): realtime.Boss;
         * }}
         */
        Boss.create = function(properties) {
            return new Boss(properties);
        };

        /**
         * Encodes the specified Boss message. Does not implicitly {@link realtime.Boss.verify|verify} messages.
         * @function encode
         * @memberof realtime.Boss
         * @static
         * @param {realtime.Boss.$Properties} message Boss message or plain object to encode
         * @param {$protobuf.Writer} [writer] Writer to encode to
         * @returns {$protobuf.Writer} Writer
         */
        Boss.encode = function (message, writer, _depth) {
            if (!writer)
                writer = $Writer.create();
            if (_depth === $undefined)
                _depth = 0;
            if (_depth > $util.recursionLimit)
                throw $Error("max depth exceeded");
            if (message.id != null && $Object.hasOwnProperty.call(message, "id") && message.id !== "")
                writer.uint32(/* id 1, wireType 2 =*/10).string(message.id);
            if (message.templateId != null && $Object.hasOwnProperty.call(message, "templateId") && message.templateId !== "")
                writer.uint32(/* id 2, wireType 2 =*/18).string(message.templateId);
            if (message.roomId != null && $Object.hasOwnProperty.call(message, "roomId") && message.roomId !== "")
                writer.uint32(/* id 3, wireType 2 =*/26).string(message.roomId);
            if (message.queueId != null && $Object.hasOwnProperty.call(message, "queueId") && message.queueId !== "")
                writer.uint32(/* id 4, wireType 2 =*/34).string(message.queueId);
            if (message.name != null && $Object.hasOwnProperty.call(message, "name") && message.name !== "")
                writer.uint32(/* id 5, wireType 2 =*/42).string(message.name);
            if (message.status != null && $Object.hasOwnProperty.call(message, "status") && message.status !== "")
                writer.uint32(/* id 6, wireType 2 =*/50).string(message.status);
            if (message.maxHp != null && $Object.hasOwnProperty.call(message, "maxHp") && (typeof message.maxHp === "object" ? message.maxHp.low || message.maxHp.high : message.maxHp !== 0))
                writer.uint32(/* id 7, wireType 0 =*/56).int64(message.maxHp);
            if (message.currentHp != null && $Object.hasOwnProperty.call(message, "currentHp") && (typeof message.currentHp === "object" ? message.currentHp.low || message.currentHp.high : message.currentHp !== 0))
                writer.uint32(/* id 8, wireType 0 =*/64).int64(message.currentHp);
            if (message.goldOnKill != null && $Object.hasOwnProperty.call(message, "goldOnKill") && (typeof message.goldOnKill === "object" ? message.goldOnKill.low || message.goldOnKill.high : message.goldOnKill !== 0))
                writer.uint32(/* id 9, wireType 0 =*/72).int64(message.goldOnKill);
            if (message.stoneOnKill != null && $Object.hasOwnProperty.call(message, "stoneOnKill") && (typeof message.stoneOnKill === "object" ? message.stoneOnKill.low || message.stoneOnKill.high : message.stoneOnKill !== 0))
                writer.uint32(/* id 10, wireType 0 =*/80).int64(message.stoneOnKill);
            if (message.talentPointsOnKill != null && $Object.hasOwnProperty.call(message, "talentPointsOnKill") && (typeof message.talentPointsOnKill === "object" ? message.talentPointsOnKill.low || message.talentPointsOnKill.high : message.talentPointsOnKill !== 0))
                writer.uint32(/* id 11, wireType 0 =*/88).int64(message.talentPointsOnKill);
            if (message.parts != null && message.parts.length)
                for (let i = 0; i < message.parts.length; ++i)
                    $root.realtime.BossPart.encode(message.parts[i], writer.uint32(/* id 12, wireType 2 =*/98).fork(), _depth + 1).ldelim();
            if (message.startedAt != null && $Object.hasOwnProperty.call(message, "startedAt") && (typeof message.startedAt === "object" ? message.startedAt.low || message.startedAt.high : message.startedAt !== 0))
                writer.uint32(/* id 13, wireType 0 =*/104).int64(message.startedAt);
            if (message.defeatedAt != null && $Object.hasOwnProperty.call(message, "defeatedAt") && (typeof message.defeatedAt === "object" ? message.defeatedAt.low || message.defeatedAt.high : message.defeatedAt !== 0))
                writer.uint32(/* id 14, wireType 0 =*/112).int64(message.defeatedAt);
            if (message.$unknowns != null && $Object.hasOwnProperty.call(message, "$unknowns"))
                for (let i = 0; i < message.$unknowns.length; ++i)
                    writer.raw(message.$unknowns[i]);
            return writer;
        };

        /**
         * Encodes the specified Boss message, length delimited. Does not implicitly {@link realtime.Boss.verify|verify} messages.
         * @function encodeDelimited
         * @memberof realtime.Boss
         * @static
         * @param {realtime.Boss.$Properties} message Boss message or plain object to encode
         * @param {$protobuf.Writer} [writer] Writer to encode to
         * @returns {$protobuf.Writer} Writer
         */
        Boss.encodeDelimited = function(message, writer) {
            return this.encode(message, (writer || $Writer.create()).fork()).ldelim();
        };

        /**
         * Decodes a Boss message from the specified reader or buffer.
         * @function decode
         * @memberof realtime.Boss
         * @static
         * @param {$protobuf.Reader|Uint8Array} reader Reader or buffer to decode from
         * @param {number} [length] Message length if known beforehand
         * @returns {realtime.Boss & realtime.Boss.$Shape} Boss
         * @throws {Error} If the payload is not a reader or valid buffer
         * @throws {$protobuf.util.ProtocolError} If required fields are missing
         */
        Boss.decode = function (reader, length, _end, _depth, _target) {
            if (!(reader instanceof $Reader))
                reader = $Reader.create(reader);
            if (_depth === $undefined)
                _depth = 0;
            if (_depth > $Reader.recursionLimit)
                throw $Error("max depth exceeded");
            let end, message, value;
            if (length === $undefined)
                end = reader.len;
            else {
                end = reader.pos + length;
                if (end > reader.len)
                    throw $RangeError("index out of range");
                length = reader.len;
                reader.len = end;
            }
            message = _target || new $root.realtime.Boss();
            while (reader.pos < end) {
                let start = reader.pos;
                let tag = reader.tag();
                if (tag === _end) {
                    _end = $undefined;
                    break;
                }
                let wireType = tag & 7;
                switch (tag >>>= 3) {
                case 1: {
                        if (wireType !== 2)
                            break;
                        if ((value = reader.stringVerify()).length)
                            message.id = value;
                        else
                            delete message.id;
                        continue;
                    }
                case 2: {
                        if (wireType !== 2)
                            break;
                        if ((value = reader.stringVerify()).length)
                            message.templateId = value;
                        else
                            delete message.templateId;
                        continue;
                    }
                case 3: {
                        if (wireType !== 2)
                            break;
                        if ((value = reader.stringVerify()).length)
                            message.roomId = value;
                        else
                            delete message.roomId;
                        continue;
                    }
                case 4: {
                        if (wireType !== 2)
                            break;
                        if ((value = reader.stringVerify()).length)
                            message.queueId = value;
                        else
                            delete message.queueId;
                        continue;
                    }
                case 5: {
                        if (wireType !== 2)
                            break;
                        if ((value = reader.stringVerify()).length)
                            message.name = value;
                        else
                            delete message.name;
                        continue;
                    }
                case 6: {
                        if (wireType !== 2)
                            break;
                        if ((value = reader.stringVerify()).length)
                            message.status = value;
                        else
                            delete message.status;
                        continue;
                    }
                case 7: {
                        if (wireType !== 0)
                            break;
                        if (typeof (value = reader.int64()) === "object" ? value.low || value.high : value !== 0)
                            message.maxHp = value;
                        else
                            delete message.maxHp;
                        continue;
                    }
                case 8: {
                        if (wireType !== 0)
                            break;
                        if (typeof (value = reader.int64()) === "object" ? value.low || value.high : value !== 0)
                            message.currentHp = value;
                        else
                            delete message.currentHp;
                        continue;
                    }
                case 9: {
                        if (wireType !== 0)
                            break;
                        if (typeof (value = reader.int64()) === "object" ? value.low || value.high : value !== 0)
                            message.goldOnKill = value;
                        else
                            delete message.goldOnKill;
                        continue;
                    }
                case 10: {
                        if (wireType !== 0)
                            break;
                        if (typeof (value = reader.int64()) === "object" ? value.low || value.high : value !== 0)
                            message.stoneOnKill = value;
                        else
                            delete message.stoneOnKill;
                        continue;
                    }
                case 11: {
                        if (wireType !== 0)
                            break;
                        if (typeof (value = reader.int64()) === "object" ? value.low || value.high : value !== 0)
                            message.talentPointsOnKill = value;
                        else
                            delete message.talentPointsOnKill;
                        continue;
                    }
                case 12: {
                        if (wireType !== 2)
                            break;
                        if (!(message.parts && message.parts.length))
                            message.parts = [];
                        message.parts.push($root.realtime.BossPart.decode(reader, reader.size(), $undefined, _depth + 1));
                        continue;
                    }
                case 13: {
                        if (wireType !== 0)
                            break;
                        if (typeof (value = reader.int64()) === "object" ? value.low || value.high : value !== 0)
                            message.startedAt = value;
                        else
                            delete message.startedAt;
                        continue;
                    }
                case 14: {
                        if (wireType !== 0)
                            break;
                        if (typeof (value = reader.int64()) === "object" ? value.low || value.high : value !== 0)
                            message.defeatedAt = value;
                        else
                            delete message.defeatedAt;
                        continue;
                    }
                }
                reader.skipType(wireType, _depth, tag);
                if (!reader.discardUnknown) {
                    $util.makeProp(message, "$unknowns", false);
                    (message.$unknowns || (message.$unknowns = [])).push(reader.raw(start, reader.pos));
                }
            }
            if (length !== $undefined) {
                if (reader.pos !== end)
                    throw $RangeError("index out of range");
                reader.len = length;
            }
            if (_end !== $undefined)
                throw $Error("missing end group");
            return message;
        };

        /**
         * Decodes a Boss message from the specified reader or buffer, length delimited.
         * @function decodeDelimited
         * @memberof realtime.Boss
         * @static
         * @param {$protobuf.Reader|Uint8Array} reader Reader or buffer to decode from
         * @returns {realtime.Boss & realtime.Boss.$Shape} Boss
         * @throws {Error} If the payload is not a reader or valid buffer
         * @throws {$protobuf.util.ProtocolError} If required fields are missing
         */
        Boss.decodeDelimited = function(reader) {
            if (!(reader instanceof $Reader))
                reader = new $Reader(reader);
            return this.decode(reader, reader.size());
        };

        /**
         * Verifies a Boss message.
         * @function verify
         * @memberof realtime.Boss
         * @static
         * @param {Object.<string,*>} message Plain object to verify
         * @returns {string|null} `null` if valid, otherwise the reason why it is not
         */
        Boss.verify = function (message, _depth) {
            if (typeof message !== "object" || message === null)
                return "object expected";
            if (_depth === $undefined)
                _depth = 0;
            if (_depth > $util.recursionLimit)
                return "max depth exceeded";
            if (message.id != null && $Object.hasOwnProperty.call(message, "id"))
                if (!$util.isString(message.id))
                    return "id: string expected";
            if (message.templateId != null && $Object.hasOwnProperty.call(message, "templateId"))
                if (!$util.isString(message.templateId))
                    return "templateId: string expected";
            if (message.roomId != null && $Object.hasOwnProperty.call(message, "roomId"))
                if (!$util.isString(message.roomId))
                    return "roomId: string expected";
            if (message.queueId != null && $Object.hasOwnProperty.call(message, "queueId"))
                if (!$util.isString(message.queueId))
                    return "queueId: string expected";
            if (message.name != null && $Object.hasOwnProperty.call(message, "name"))
                if (!$util.isString(message.name))
                    return "name: string expected";
            if (message.status != null && $Object.hasOwnProperty.call(message, "status"))
                if (!$util.isString(message.status))
                    return "status: string expected";
            if (message.maxHp != null && $Object.hasOwnProperty.call(message, "maxHp"))
                if (!$util.isInteger(message.maxHp) && !(message.maxHp && $util.isInteger(message.maxHp.low) && $util.isInteger(message.maxHp.high)))
                    return "maxHp: integer|Long expected";
            if (message.currentHp != null && $Object.hasOwnProperty.call(message, "currentHp"))
                if (!$util.isInteger(message.currentHp) && !(message.currentHp && $util.isInteger(message.currentHp.low) && $util.isInteger(message.currentHp.high)))
                    return "currentHp: integer|Long expected";
            if (message.goldOnKill != null && $Object.hasOwnProperty.call(message, "goldOnKill"))
                if (!$util.isInteger(message.goldOnKill) && !(message.goldOnKill && $util.isInteger(message.goldOnKill.low) && $util.isInteger(message.goldOnKill.high)))
                    return "goldOnKill: integer|Long expected";
            if (message.stoneOnKill != null && $Object.hasOwnProperty.call(message, "stoneOnKill"))
                if (!$util.isInteger(message.stoneOnKill) && !(message.stoneOnKill && $util.isInteger(message.stoneOnKill.low) && $util.isInteger(message.stoneOnKill.high)))
                    return "stoneOnKill: integer|Long expected";
            if (message.talentPointsOnKill != null && $Object.hasOwnProperty.call(message, "talentPointsOnKill"))
                if (!$util.isInteger(message.talentPointsOnKill) && !(message.talentPointsOnKill && $util.isInteger(message.talentPointsOnKill.low) && $util.isInteger(message.talentPointsOnKill.high)))
                    return "talentPointsOnKill: integer|Long expected";
            if (message.parts != null && $Object.hasOwnProperty.call(message, "parts")) {
                if (!$Array.isArray(message.parts))
                    return "parts: array expected";
                for (let i = 0; i < message.parts.length; ++i) {
                    let error = $root.realtime.BossPart.verify(message.parts[i], _depth + 1);
                    if (error)
                        return "parts." + error;
                }
            }
            if (message.startedAt != null && $Object.hasOwnProperty.call(message, "startedAt"))
                if (!$util.isInteger(message.startedAt) && !(message.startedAt && $util.isInteger(message.startedAt.low) && $util.isInteger(message.startedAt.high)))
                    return "startedAt: integer|Long expected";
            if (message.defeatedAt != null && $Object.hasOwnProperty.call(message, "defeatedAt"))
                if (!$util.isInteger(message.defeatedAt) && !(message.defeatedAt && $util.isInteger(message.defeatedAt.low) && $util.isInteger(message.defeatedAt.high)))
                    return "defeatedAt: integer|Long expected";
            return null;
        };

        /**
         * Creates a Boss message from a plain object. Also converts values to their respective internal types.
         * @function fromObject
         * @memberof realtime.Boss
         * @static
         * @param {Object.<string,*>} object Plain object
         * @returns {realtime.Boss} Boss
         */
        Boss.fromObject = function (object, _depth) {
            if (object instanceof $root.realtime.Boss)
                return object;
            if (!$util.isObject(object))
                throw $TypeError(".realtime.Boss: object expected");
            if (_depth === $undefined)
                _depth = 0;
            if (_depth > $util.recursionLimit)
                throw $Error("max depth exceeded");
            let message = new $root.realtime.Boss();
            if (object.id != null)
                if (typeof object.id !== "string" || object.id.length)
                    message.id = $String(object.id);
            if (object.templateId != null)
                if (typeof object.templateId !== "string" || object.templateId.length)
                    message.templateId = $String(object.templateId);
            if (object.roomId != null)
                if (typeof object.roomId !== "string" || object.roomId.length)
                    message.roomId = $String(object.roomId);
            if (object.queueId != null)
                if (typeof object.queueId !== "string" || object.queueId.length)
                    message.queueId = $String(object.queueId);
            if (object.name != null)
                if (typeof object.name !== "string" || object.name.length)
                    message.name = $String(object.name);
            if (object.status != null)
                if (typeof object.status !== "string" || object.status.length)
                    message.status = $String(object.status);
            if (object.maxHp != null)
                if (typeof object.maxHp === "object" ? object.maxHp.low || object.maxHp.high : $Number(object.maxHp) !== 0)
                    if ($util.Long)
                        message.maxHp = $util.Long.fromValue(object.maxHp, false);
                    else if (typeof object.maxHp === "string")
                        message.maxHp = $parseInt(object.maxHp, 10);
                    else if (typeof object.maxHp === "number")
                        message.maxHp = object.maxHp;
                    else if (typeof object.maxHp === "object")
                        message.maxHp = new $util.LongBits(object.maxHp.low >>> 0, object.maxHp.high >>> 0).toNumber();
            if (object.currentHp != null)
                if (typeof object.currentHp === "object" ? object.currentHp.low || object.currentHp.high : $Number(object.currentHp) !== 0)
                    if ($util.Long)
                        message.currentHp = $util.Long.fromValue(object.currentHp, false);
                    else if (typeof object.currentHp === "string")
                        message.currentHp = $parseInt(object.currentHp, 10);
                    else if (typeof object.currentHp === "number")
                        message.currentHp = object.currentHp;
                    else if (typeof object.currentHp === "object")
                        message.currentHp = new $util.LongBits(object.currentHp.low >>> 0, object.currentHp.high >>> 0).toNumber();
            if (object.goldOnKill != null)
                if (typeof object.goldOnKill === "object" ? object.goldOnKill.low || object.goldOnKill.high : $Number(object.goldOnKill) !== 0)
                    if ($util.Long)
                        message.goldOnKill = $util.Long.fromValue(object.goldOnKill, false);
                    else if (typeof object.goldOnKill === "string")
                        message.goldOnKill = $parseInt(object.goldOnKill, 10);
                    else if (typeof object.goldOnKill === "number")
                        message.goldOnKill = object.goldOnKill;
                    else if (typeof object.goldOnKill === "object")
                        message.goldOnKill = new $util.LongBits(object.goldOnKill.low >>> 0, object.goldOnKill.high >>> 0).toNumber();
            if (object.stoneOnKill != null)
                if (typeof object.stoneOnKill === "object" ? object.stoneOnKill.low || object.stoneOnKill.high : $Number(object.stoneOnKill) !== 0)
                    if ($util.Long)
                        message.stoneOnKill = $util.Long.fromValue(object.stoneOnKill, false);
                    else if (typeof object.stoneOnKill === "string")
                        message.stoneOnKill = $parseInt(object.stoneOnKill, 10);
                    else if (typeof object.stoneOnKill === "number")
                        message.stoneOnKill = object.stoneOnKill;
                    else if (typeof object.stoneOnKill === "object")
                        message.stoneOnKill = new $util.LongBits(object.stoneOnKill.low >>> 0, object.stoneOnKill.high >>> 0).toNumber();
            if (object.talentPointsOnKill != null)
                if (typeof object.talentPointsOnKill === "object" ? object.talentPointsOnKill.low || object.talentPointsOnKill.high : $Number(object.talentPointsOnKill) !== 0)
                    if ($util.Long)
                        message.talentPointsOnKill = $util.Long.fromValue(object.talentPointsOnKill, false);
                    else if (typeof object.talentPointsOnKill === "string")
                        message.talentPointsOnKill = $parseInt(object.talentPointsOnKill, 10);
                    else if (typeof object.talentPointsOnKill === "number")
                        message.talentPointsOnKill = object.talentPointsOnKill;
                    else if (typeof object.talentPointsOnKill === "object")
                        message.talentPointsOnKill = new $util.LongBits(object.talentPointsOnKill.low >>> 0, object.talentPointsOnKill.high >>> 0).toNumber();
            if (object.parts) {
                if (!$Array.isArray(object.parts))
                    throw $TypeError(".realtime.Boss.parts: array expected");
                message.parts = $Array(object.parts.length);
                for (let i = 0; i < object.parts.length; ++i) {
                    if (!$util.isObject(object.parts[i]))
                        throw $TypeError(".realtime.Boss.parts: object expected");
                    message.parts[i] = $root.realtime.BossPart.fromObject(object.parts[i], _depth + 1);
                }
            }
            if (object.startedAt != null)
                if (typeof object.startedAt === "object" ? object.startedAt.low || object.startedAt.high : $Number(object.startedAt) !== 0)
                    if ($util.Long)
                        message.startedAt = $util.Long.fromValue(object.startedAt, false);
                    else if (typeof object.startedAt === "string")
                        message.startedAt = $parseInt(object.startedAt, 10);
                    else if (typeof object.startedAt === "number")
                        message.startedAt = object.startedAt;
                    else if (typeof object.startedAt === "object")
                        message.startedAt = new $util.LongBits(object.startedAt.low >>> 0, object.startedAt.high >>> 0).toNumber();
            if (object.defeatedAt != null)
                if (typeof object.defeatedAt === "object" ? object.defeatedAt.low || object.defeatedAt.high : $Number(object.defeatedAt) !== 0)
                    if ($util.Long)
                        message.defeatedAt = $util.Long.fromValue(object.defeatedAt, false);
                    else if (typeof object.defeatedAt === "string")
                        message.defeatedAt = $parseInt(object.defeatedAt, 10);
                    else if (typeof object.defeatedAt === "number")
                        message.defeatedAt = object.defeatedAt;
                    else if (typeof object.defeatedAt === "object")
                        message.defeatedAt = new $util.LongBits(object.defeatedAt.low >>> 0, object.defeatedAt.high >>> 0).toNumber();
            return message;
        };

        /**
         * Creates a plain object from a Boss message. Also converts values to other types if specified.
         * @function toObject
         * @memberof realtime.Boss
         * @static
         * @param {realtime.Boss} message Boss
         * @param {$protobuf.IConversionOptions} [options] Conversion options
         * @returns {Object.<string,*>} Plain object
         */
        Boss.toObject = function (message, options, _depth) {
            if (!options)
                options = {};
            if (_depth === $undefined)
                _depth = 0;
            if (_depth > $util.recursionLimit)
                throw $Error("max depth exceeded");
            let object = {};
            if (options.arrays || options.defaults)
                object.parts = [];
            if (options.defaults) {
                object.id = "";
                object.templateId = "";
                object.roomId = "";
                object.queueId = "";
                object.name = "";
                object.status = "";
                if ($util.Long) {
                    let long = new $util.Long(0, 0, false);
                    object.maxHp = options.longs === $String ? long.toString() : options.longs === $Number ? long.toNumber() : typeof $BigInt !== "undefined" && options.longs === $BigInt ? long.toBigInt() : long;
                } else
                    object.maxHp = options.longs === $String ? "0" : typeof $BigInt !== "undefined" && options.longs === $BigInt ? $BigInt("0") : 0;
                if ($util.Long) {
                    let long = new $util.Long(0, 0, false);
                    object.currentHp = options.longs === $String ? long.toString() : options.longs === $Number ? long.toNumber() : typeof $BigInt !== "undefined" && options.longs === $BigInt ? long.toBigInt() : long;
                } else
                    object.currentHp = options.longs === $String ? "0" : typeof $BigInt !== "undefined" && options.longs === $BigInt ? $BigInt("0") : 0;
                if ($util.Long) {
                    let long = new $util.Long(0, 0, false);
                    object.goldOnKill = options.longs === $String ? long.toString() : options.longs === $Number ? long.toNumber() : typeof $BigInt !== "undefined" && options.longs === $BigInt ? long.toBigInt() : long;
                } else
                    object.goldOnKill = options.longs === $String ? "0" : typeof $BigInt !== "undefined" && options.longs === $BigInt ? $BigInt("0") : 0;
                if ($util.Long) {
                    let long = new $util.Long(0, 0, false);
                    object.stoneOnKill = options.longs === $String ? long.toString() : options.longs === $Number ? long.toNumber() : typeof $BigInt !== "undefined" && options.longs === $BigInt ? long.toBigInt() : long;
                } else
                    object.stoneOnKill = options.longs === $String ? "0" : typeof $BigInt !== "undefined" && options.longs === $BigInt ? $BigInt("0") : 0;
                if ($util.Long) {
                    let long = new $util.Long(0, 0, false);
                    object.talentPointsOnKill = options.longs === $String ? long.toString() : options.longs === $Number ? long.toNumber() : typeof $BigInt !== "undefined" && options.longs === $BigInt ? long.toBigInt() : long;
                } else
                    object.talentPointsOnKill = options.longs === $String ? "0" : typeof $BigInt !== "undefined" && options.longs === $BigInt ? $BigInt("0") : 0;
                if ($util.Long) {
                    let long = new $util.Long(0, 0, false);
                    object.startedAt = options.longs === $String ? long.toString() : options.longs === $Number ? long.toNumber() : typeof $BigInt !== "undefined" && options.longs === $BigInt ? long.toBigInt() : long;
                } else
                    object.startedAt = options.longs === $String ? "0" : typeof $BigInt !== "undefined" && options.longs === $BigInt ? $BigInt("0") : 0;
                if ($util.Long) {
                    let long = new $util.Long(0, 0, false);
                    object.defeatedAt = options.longs === $String ? long.toString() : options.longs === $Number ? long.toNumber() : typeof $BigInt !== "undefined" && options.longs === $BigInt ? long.toBigInt() : long;
                } else
                    object.defeatedAt = options.longs === $String ? "0" : typeof $BigInt !== "undefined" && options.longs === $BigInt ? $BigInt("0") : 0;
            }
            if (message.id != null && $Object.hasOwnProperty.call(message, "id"))
                object.id = message.id;
            if (message.templateId != null && $Object.hasOwnProperty.call(message, "templateId"))
                object.templateId = message.templateId;
            if (message.roomId != null && $Object.hasOwnProperty.call(message, "roomId"))
                object.roomId = message.roomId;
            if (message.queueId != null && $Object.hasOwnProperty.call(message, "queueId"))
                object.queueId = message.queueId;
            if (message.name != null && $Object.hasOwnProperty.call(message, "name"))
                object.name = message.name;
            if (message.status != null && $Object.hasOwnProperty.call(message, "status"))
                object.status = message.status;
            if (message.maxHp != null && $Object.hasOwnProperty.call(message, "maxHp"))
                if (typeof $BigInt !== "undefined" && options.longs === $BigInt)
                    object.maxHp = typeof message.maxHp === "number" ? $BigInt(message.maxHp) : $util.Long.fromBits(message.maxHp.low >>> 0, message.maxHp.high >>> 0, false).toBigInt();
                else if (typeof message.maxHp === "number")
                    object.maxHp = options.longs === $String ? $String(message.maxHp) : message.maxHp;
                else
                    object.maxHp = options.longs === $String ? $util.Long.prototype.toString.call(message.maxHp) : options.longs === $Number ? new $util.LongBits(message.maxHp.low >>> 0, message.maxHp.high >>> 0).toNumber() : message.maxHp;
            if (message.currentHp != null && $Object.hasOwnProperty.call(message, "currentHp"))
                if (typeof $BigInt !== "undefined" && options.longs === $BigInt)
                    object.currentHp = typeof message.currentHp === "number" ? $BigInt(message.currentHp) : $util.Long.fromBits(message.currentHp.low >>> 0, message.currentHp.high >>> 0, false).toBigInt();
                else if (typeof message.currentHp === "number")
                    object.currentHp = options.longs === $String ? $String(message.currentHp) : message.currentHp;
                else
                    object.currentHp = options.longs === $String ? $util.Long.prototype.toString.call(message.currentHp) : options.longs === $Number ? new $util.LongBits(message.currentHp.low >>> 0, message.currentHp.high >>> 0).toNumber() : message.currentHp;
            if (message.goldOnKill != null && $Object.hasOwnProperty.call(message, "goldOnKill"))
                if (typeof $BigInt !== "undefined" && options.longs === $BigInt)
                    object.goldOnKill = typeof message.goldOnKill === "number" ? $BigInt(message.goldOnKill) : $util.Long.fromBits(message.goldOnKill.low >>> 0, message.goldOnKill.high >>> 0, false).toBigInt();
                else if (typeof message.goldOnKill === "number")
                    object.goldOnKill = options.longs === $String ? $String(message.goldOnKill) : message.goldOnKill;
                else
                    object.goldOnKill = options.longs === $String ? $util.Long.prototype.toString.call(message.goldOnKill) : options.longs === $Number ? new $util.LongBits(message.goldOnKill.low >>> 0, message.goldOnKill.high >>> 0).toNumber() : message.goldOnKill;
            if (message.stoneOnKill != null && $Object.hasOwnProperty.call(message, "stoneOnKill"))
                if (typeof $BigInt !== "undefined" && options.longs === $BigInt)
                    object.stoneOnKill = typeof message.stoneOnKill === "number" ? $BigInt(message.stoneOnKill) : $util.Long.fromBits(message.stoneOnKill.low >>> 0, message.stoneOnKill.high >>> 0, false).toBigInt();
                else if (typeof message.stoneOnKill === "number")
                    object.stoneOnKill = options.longs === $String ? $String(message.stoneOnKill) : message.stoneOnKill;
                else
                    object.stoneOnKill = options.longs === $String ? $util.Long.prototype.toString.call(message.stoneOnKill) : options.longs === $Number ? new $util.LongBits(message.stoneOnKill.low >>> 0, message.stoneOnKill.high >>> 0).toNumber() : message.stoneOnKill;
            if (message.talentPointsOnKill != null && $Object.hasOwnProperty.call(message, "talentPointsOnKill"))
                if (typeof $BigInt !== "undefined" && options.longs === $BigInt)
                    object.talentPointsOnKill = typeof message.talentPointsOnKill === "number" ? $BigInt(message.talentPointsOnKill) : $util.Long.fromBits(message.talentPointsOnKill.low >>> 0, message.talentPointsOnKill.high >>> 0, false).toBigInt();
                else if (typeof message.talentPointsOnKill === "number")
                    object.talentPointsOnKill = options.longs === $String ? $String(message.talentPointsOnKill) : message.talentPointsOnKill;
                else
                    object.talentPointsOnKill = options.longs === $String ? $util.Long.prototype.toString.call(message.talentPointsOnKill) : options.longs === $Number ? new $util.LongBits(message.talentPointsOnKill.low >>> 0, message.talentPointsOnKill.high >>> 0).toNumber() : message.talentPointsOnKill;
            if (message.parts && message.parts.length) {
                object.parts = $Array(message.parts.length);
                for (let j = 0; j < message.parts.length; ++j)
                    object.parts[j] = $root.realtime.BossPart.toObject(message.parts[j], options, _depth + 1);
            }
            if (message.startedAt != null && $Object.hasOwnProperty.call(message, "startedAt"))
                if (typeof $BigInt !== "undefined" && options.longs === $BigInt)
                    object.startedAt = typeof message.startedAt === "number" ? $BigInt(message.startedAt) : $util.Long.fromBits(message.startedAt.low >>> 0, message.startedAt.high >>> 0, false).toBigInt();
                else if (typeof message.startedAt === "number")
                    object.startedAt = options.longs === $String ? $String(message.startedAt) : message.startedAt;
                else
                    object.startedAt = options.longs === $String ? $util.Long.prototype.toString.call(message.startedAt) : options.longs === $Number ? new $util.LongBits(message.startedAt.low >>> 0, message.startedAt.high >>> 0).toNumber() : message.startedAt;
            if (message.defeatedAt != null && $Object.hasOwnProperty.call(message, "defeatedAt"))
                if (typeof $BigInt !== "undefined" && options.longs === $BigInt)
                    object.defeatedAt = typeof message.defeatedAt === "number" ? $BigInt(message.defeatedAt) : $util.Long.fromBits(message.defeatedAt.low >>> 0, message.defeatedAt.high >>> 0, false).toBigInt();
                else if (typeof message.defeatedAt === "number")
                    object.defeatedAt = options.longs === $String ? $String(message.defeatedAt) : message.defeatedAt;
                else
                    object.defeatedAt = options.longs === $String ? $util.Long.prototype.toString.call(message.defeatedAt) : options.longs === $Number ? new $util.LongBits(message.defeatedAt.low >>> 0, message.defeatedAt.high >>> 0).toNumber() : message.defeatedAt;
            return object;
        };

        /**
         * Converts this Boss to JSON.
         * @function toJSON
         * @memberof realtime.Boss
         * @instance
         * @returns {Object.<string,*>} JSON object
         */
        Boss.prototype.toJSON = function() {
            return Boss.toObject(this, $protobuf.util.toJSONOptions);
        };

        /**
         * Gets the type url for Boss
         * @function getTypeUrl
         * @memberof realtime.Boss
         * @static
         * @param {string} [prefix] Custom type url prefix, defaults to `"type.googleapis.com"`
         * @returns {string} The type url
         */
        Boss.getTypeUrl = function(prefix) {
            if (prefix === $undefined)
                prefix = "type.googleapis.com";
            return prefix + "/realtime.Boss";
        };

        return Boss;
    })();

    realtime.BossLeaderboardEntry = (function() {

        /**
         * Properties of a BossLeaderboardEntry.
         * @typedef {Object} realtime.BossLeaderboardEntry.$Properties
         * @property {number|null} [rank] BossLeaderboardEntry rank
         * @property {string|null} [nickname] BossLeaderboardEntry nickname
         * @property {number|Long|null} [damage] BossLeaderboardEntry damage
         * @property {Array.<Uint8Array>} [$unknowns] Unknown fields preserved while decoding when enabled
         */

        /**
         * Properties of a BossLeaderboardEntry.
         * @memberof realtime
         * @interface IBossLeaderboardEntry
         * @augments realtime.BossLeaderboardEntry.$Properties
         * @deprecated Use realtime.BossLeaderboardEntry.$Properties instead.
         */

        /**
         * Shape of a BossLeaderboardEntry.
         * @typedef {realtime.BossLeaderboardEntry.$Properties} realtime.BossLeaderboardEntry.$Shape
         */

        /**
         * Constructs a new BossLeaderboardEntry.
         * @memberof realtime
         * @classdesc Represents a BossLeaderboardEntry.
         * @constructor
         * @param {realtime.BossLeaderboardEntry.$Properties=} [properties] Properties to set
         * @property {Array.<Uint8Array>} [$unknowns] Unknown fields preserved while decoding when enabled
         */
        const BossLeaderboardEntry = function (properties) {
            if (properties)
                for (let keys = $Object.keys(properties), i = 0; i < keys.length; ++i)
                    if (properties[keys[i]] != null && keys[i] !== "__proto__")
                        this[keys[i]] = properties[keys[i]];
        };

        /**
         * BossLeaderboardEntry rank.
         * @member {number} rank
         * @memberof realtime.BossLeaderboardEntry
         * @instance
         */
        BossLeaderboardEntry.prototype.rank = 0;

        /**
         * BossLeaderboardEntry nickname.
         * @member {string} nickname
         * @memberof realtime.BossLeaderboardEntry
         * @instance
         */
        BossLeaderboardEntry.prototype.nickname = "";

        /**
         * BossLeaderboardEntry damage.
         * @member {number|Long} damage
         * @memberof realtime.BossLeaderboardEntry
         * @instance
         */
        BossLeaderboardEntry.prototype.damage = $util.Long ? $util.Long.fromBits(0,0,false) : 0;

        /**
         * Creates a new BossLeaderboardEntry instance using the specified properties.
         * @function create
         * @memberof realtime.BossLeaderboardEntry
         * @static
         * @param {realtime.BossLeaderboardEntry.$Properties=} [properties] Properties to set
         * @returns {realtime.BossLeaderboardEntry} BossLeaderboardEntry instance
         * @type {{
         *   (properties: realtime.BossLeaderboardEntry.$Shape): realtime.BossLeaderboardEntry & realtime.BossLeaderboardEntry.$Shape;
         *   (properties?: realtime.BossLeaderboardEntry.$Properties): realtime.BossLeaderboardEntry;
         * }}
         */
        BossLeaderboardEntry.create = function(properties) {
            return new BossLeaderboardEntry(properties);
        };

        /**
         * Encodes the specified BossLeaderboardEntry message. Does not implicitly {@link realtime.BossLeaderboardEntry.verify|verify} messages.
         * @function encode
         * @memberof realtime.BossLeaderboardEntry
         * @static
         * @param {realtime.BossLeaderboardEntry.$Properties} message BossLeaderboardEntry message or plain object to encode
         * @param {$protobuf.Writer} [writer] Writer to encode to
         * @returns {$protobuf.Writer} Writer
         */
        BossLeaderboardEntry.encode = function (message, writer, _depth) {
            if (!writer)
                writer = $Writer.create();
            if (_depth === $undefined)
                _depth = 0;
            if (_depth > $util.recursionLimit)
                throw $Error("max depth exceeded");
            if (message.rank != null && $Object.hasOwnProperty.call(message, "rank") && message.rank !== 0)
                writer.uint32(/* id 1, wireType 0 =*/8).int32(message.rank);
            if (message.nickname != null && $Object.hasOwnProperty.call(message, "nickname") && message.nickname !== "")
                writer.uint32(/* id 2, wireType 2 =*/18).string(message.nickname);
            if (message.damage != null && $Object.hasOwnProperty.call(message, "damage") && (typeof message.damage === "object" ? message.damage.low || message.damage.high : message.damage !== 0))
                writer.uint32(/* id 3, wireType 0 =*/24).int64(message.damage);
            if (message.$unknowns != null && $Object.hasOwnProperty.call(message, "$unknowns"))
                for (let i = 0; i < message.$unknowns.length; ++i)
                    writer.raw(message.$unknowns[i]);
            return writer;
        };

        /**
         * Encodes the specified BossLeaderboardEntry message, length delimited. Does not implicitly {@link realtime.BossLeaderboardEntry.verify|verify} messages.
         * @function encodeDelimited
         * @memberof realtime.BossLeaderboardEntry
         * @static
         * @param {realtime.BossLeaderboardEntry.$Properties} message BossLeaderboardEntry message or plain object to encode
         * @param {$protobuf.Writer} [writer] Writer to encode to
         * @returns {$protobuf.Writer} Writer
         */
        BossLeaderboardEntry.encodeDelimited = function(message, writer) {
            return this.encode(message, (writer || $Writer.create()).fork()).ldelim();
        };

        /**
         * Decodes a BossLeaderboardEntry message from the specified reader or buffer.
         * @function decode
         * @memberof realtime.BossLeaderboardEntry
         * @static
         * @param {$protobuf.Reader|Uint8Array} reader Reader or buffer to decode from
         * @param {number} [length] Message length if known beforehand
         * @returns {realtime.BossLeaderboardEntry & realtime.BossLeaderboardEntry.$Shape} BossLeaderboardEntry
         * @throws {Error} If the payload is not a reader or valid buffer
         * @throws {$protobuf.util.ProtocolError} If required fields are missing
         */
        BossLeaderboardEntry.decode = function (reader, length, _end, _depth, _target) {
            if (!(reader instanceof $Reader))
                reader = $Reader.create(reader);
            if (_depth === $undefined)
                _depth = 0;
            if (_depth > $Reader.recursionLimit)
                throw $Error("max depth exceeded");
            let end, message, value;
            if (length === $undefined)
                end = reader.len;
            else {
                end = reader.pos + length;
                if (end > reader.len)
                    throw $RangeError("index out of range");
                length = reader.len;
                reader.len = end;
            }
            message = _target || new $root.realtime.BossLeaderboardEntry();
            while (reader.pos < end) {
                let start = reader.pos;
                let tag = reader.tag();
                if (tag === _end) {
                    _end = $undefined;
                    break;
                }
                let wireType = tag & 7;
                switch (tag >>>= 3) {
                case 1: {
                        if (wireType !== 0)
                            break;
                        if (value = reader.int32())
                            message.rank = value;
                        else
                            delete message.rank;
                        continue;
                    }
                case 2: {
                        if (wireType !== 2)
                            break;
                        if ((value = reader.stringVerify()).length)
                            message.nickname = value;
                        else
                            delete message.nickname;
                        continue;
                    }
                case 3: {
                        if (wireType !== 0)
                            break;
                        if (typeof (value = reader.int64()) === "object" ? value.low || value.high : value !== 0)
                            message.damage = value;
                        else
                            delete message.damage;
                        continue;
                    }
                }
                reader.skipType(wireType, _depth, tag);
                if (!reader.discardUnknown) {
                    $util.makeProp(message, "$unknowns", false);
                    (message.$unknowns || (message.$unknowns = [])).push(reader.raw(start, reader.pos));
                }
            }
            if (length !== $undefined) {
                if (reader.pos !== end)
                    throw $RangeError("index out of range");
                reader.len = length;
            }
            if (_end !== $undefined)
                throw $Error("missing end group");
            return message;
        };

        /**
         * Decodes a BossLeaderboardEntry message from the specified reader or buffer, length delimited.
         * @function decodeDelimited
         * @memberof realtime.BossLeaderboardEntry
         * @static
         * @param {$protobuf.Reader|Uint8Array} reader Reader or buffer to decode from
         * @returns {realtime.BossLeaderboardEntry & realtime.BossLeaderboardEntry.$Shape} BossLeaderboardEntry
         * @throws {Error} If the payload is not a reader or valid buffer
         * @throws {$protobuf.util.ProtocolError} If required fields are missing
         */
        BossLeaderboardEntry.decodeDelimited = function(reader) {
            if (!(reader instanceof $Reader))
                reader = new $Reader(reader);
            return this.decode(reader, reader.size());
        };

        /**
         * Verifies a BossLeaderboardEntry message.
         * @function verify
         * @memberof realtime.BossLeaderboardEntry
         * @static
         * @param {Object.<string,*>} message Plain object to verify
         * @returns {string|null} `null` if valid, otherwise the reason why it is not
         */
        BossLeaderboardEntry.verify = function (message, _depth) {
            if (typeof message !== "object" || message === null)
                return "object expected";
            if (_depth === $undefined)
                _depth = 0;
            if (_depth > $util.recursionLimit)
                return "max depth exceeded";
            if (message.rank != null && $Object.hasOwnProperty.call(message, "rank"))
                if (!$util.isInteger(message.rank))
                    return "rank: integer expected";
            if (message.nickname != null && $Object.hasOwnProperty.call(message, "nickname"))
                if (!$util.isString(message.nickname))
                    return "nickname: string expected";
            if (message.damage != null && $Object.hasOwnProperty.call(message, "damage"))
                if (!$util.isInteger(message.damage) && !(message.damage && $util.isInteger(message.damage.low) && $util.isInteger(message.damage.high)))
                    return "damage: integer|Long expected";
            return null;
        };

        /**
         * Creates a BossLeaderboardEntry message from a plain object. Also converts values to their respective internal types.
         * @function fromObject
         * @memberof realtime.BossLeaderboardEntry
         * @static
         * @param {Object.<string,*>} object Plain object
         * @returns {realtime.BossLeaderboardEntry} BossLeaderboardEntry
         */
        BossLeaderboardEntry.fromObject = function (object, _depth) {
            if (object instanceof $root.realtime.BossLeaderboardEntry)
                return object;
            if (!$util.isObject(object))
                throw $TypeError(".realtime.BossLeaderboardEntry: object expected");
            if (_depth === $undefined)
                _depth = 0;
            if (_depth > $util.recursionLimit)
                throw $Error("max depth exceeded");
            let message = new $root.realtime.BossLeaderboardEntry();
            if (object.rank != null)
                if ($Number(object.rank) !== 0)
                    message.rank = object.rank | 0;
            if (object.nickname != null)
                if (typeof object.nickname !== "string" || object.nickname.length)
                    message.nickname = $String(object.nickname);
            if (object.damage != null)
                if (typeof object.damage === "object" ? object.damage.low || object.damage.high : $Number(object.damage) !== 0)
                    if ($util.Long)
                        message.damage = $util.Long.fromValue(object.damage, false);
                    else if (typeof object.damage === "string")
                        message.damage = $parseInt(object.damage, 10);
                    else if (typeof object.damage === "number")
                        message.damage = object.damage;
                    else if (typeof object.damage === "object")
                        message.damage = new $util.LongBits(object.damage.low >>> 0, object.damage.high >>> 0).toNumber();
            return message;
        };

        /**
         * Creates a plain object from a BossLeaderboardEntry message. Also converts values to other types if specified.
         * @function toObject
         * @memberof realtime.BossLeaderboardEntry
         * @static
         * @param {realtime.BossLeaderboardEntry} message BossLeaderboardEntry
         * @param {$protobuf.IConversionOptions} [options] Conversion options
         * @returns {Object.<string,*>} Plain object
         */
        BossLeaderboardEntry.toObject = function (message, options, _depth) {
            if (!options)
                options = {};
            if (_depth === $undefined)
                _depth = 0;
            if (_depth > $util.recursionLimit)
                throw $Error("max depth exceeded");
            let object = {};
            if (options.defaults) {
                object.rank = 0;
                object.nickname = "";
                if ($util.Long) {
                    let long = new $util.Long(0, 0, false);
                    object.damage = options.longs === $String ? long.toString() : options.longs === $Number ? long.toNumber() : typeof $BigInt !== "undefined" && options.longs === $BigInt ? long.toBigInt() : long;
                } else
                    object.damage = options.longs === $String ? "0" : typeof $BigInt !== "undefined" && options.longs === $BigInt ? $BigInt("0") : 0;
            }
            if (message.rank != null && $Object.hasOwnProperty.call(message, "rank"))
                object.rank = message.rank;
            if (message.nickname != null && $Object.hasOwnProperty.call(message, "nickname"))
                object.nickname = message.nickname;
            if (message.damage != null && $Object.hasOwnProperty.call(message, "damage"))
                if (typeof $BigInt !== "undefined" && options.longs === $BigInt)
                    object.damage = typeof message.damage === "number" ? $BigInt(message.damage) : $util.Long.fromBits(message.damage.low >>> 0, message.damage.high >>> 0, false).toBigInt();
                else if (typeof message.damage === "number")
                    object.damage = options.longs === $String ? $String(message.damage) : message.damage;
                else
                    object.damage = options.longs === $String ? $util.Long.prototype.toString.call(message.damage) : options.longs === $Number ? new $util.LongBits(message.damage.low >>> 0, message.damage.high >>> 0).toNumber() : message.damage;
            return object;
        };

        /**
         * Converts this BossLeaderboardEntry to JSON.
         * @function toJSON
         * @memberof realtime.BossLeaderboardEntry
         * @instance
         * @returns {Object.<string,*>} JSON object
         */
        BossLeaderboardEntry.prototype.toJSON = function() {
            return BossLeaderboardEntry.toObject(this, $protobuf.util.toJSONOptions);
        };

        /**
         * Gets the type url for BossLeaderboardEntry
         * @function getTypeUrl
         * @memberof realtime.BossLeaderboardEntry
         * @static
         * @param {string} [prefix] Custom type url prefix, defaults to `"type.googleapis.com"`
         * @returns {string} The type url
         */
        BossLeaderboardEntry.getTypeUrl = function(prefix) {
            if (prefix === $undefined)
                prefix = "type.googleapis.com";
            return prefix + "/realtime.BossLeaderboardEntry";
        };

        return BossLeaderboardEntry;
    })();

    realtime.BossUserStats = (function() {

        /**
         * Properties of a BossUserStats.
         * @typedef {Object} realtime.BossUserStats.$Properties
         * @property {string|null} [nickname] BossUserStats nickname
         * @property {number|Long|null} [damage] BossUserStats damage
         * @property {number|null} [rank] BossUserStats rank
         * @property {Array.<Uint8Array>} [$unknowns] Unknown fields preserved while decoding when enabled
         */

        /**
         * Properties of a BossUserStats.
         * @memberof realtime
         * @interface IBossUserStats
         * @augments realtime.BossUserStats.$Properties
         * @deprecated Use realtime.BossUserStats.$Properties instead.
         */

        /**
         * Shape of a BossUserStats.
         * @typedef {realtime.BossUserStats.$Properties} realtime.BossUserStats.$Shape
         */

        /**
         * Constructs a new BossUserStats.
         * @memberof realtime
         * @classdesc Represents a BossUserStats.
         * @constructor
         * @param {realtime.BossUserStats.$Properties=} [properties] Properties to set
         * @property {Array.<Uint8Array>} [$unknowns] Unknown fields preserved while decoding when enabled
         */
        const BossUserStats = function (properties) {
            if (properties)
                for (let keys = $Object.keys(properties), i = 0; i < keys.length; ++i)
                    if (properties[keys[i]] != null && keys[i] !== "__proto__")
                        this[keys[i]] = properties[keys[i]];
        };

        /**
         * BossUserStats nickname.
         * @member {string} nickname
         * @memberof realtime.BossUserStats
         * @instance
         */
        BossUserStats.prototype.nickname = "";

        /**
         * BossUserStats damage.
         * @member {number|Long} damage
         * @memberof realtime.BossUserStats
         * @instance
         */
        BossUserStats.prototype.damage = $util.Long ? $util.Long.fromBits(0,0,false) : 0;

        /**
         * BossUserStats rank.
         * @member {number} rank
         * @memberof realtime.BossUserStats
         * @instance
         */
        BossUserStats.prototype.rank = 0;

        /**
         * Creates a new BossUserStats instance using the specified properties.
         * @function create
         * @memberof realtime.BossUserStats
         * @static
         * @param {realtime.BossUserStats.$Properties=} [properties] Properties to set
         * @returns {realtime.BossUserStats} BossUserStats instance
         * @type {{
         *   (properties: realtime.BossUserStats.$Shape): realtime.BossUserStats & realtime.BossUserStats.$Shape;
         *   (properties?: realtime.BossUserStats.$Properties): realtime.BossUserStats;
         * }}
         */
        BossUserStats.create = function(properties) {
            return new BossUserStats(properties);
        };

        /**
         * Encodes the specified BossUserStats message. Does not implicitly {@link realtime.BossUserStats.verify|verify} messages.
         * @function encode
         * @memberof realtime.BossUserStats
         * @static
         * @param {realtime.BossUserStats.$Properties} message BossUserStats message or plain object to encode
         * @param {$protobuf.Writer} [writer] Writer to encode to
         * @returns {$protobuf.Writer} Writer
         */
        BossUserStats.encode = function (message, writer, _depth) {
            if (!writer)
                writer = $Writer.create();
            if (_depth === $undefined)
                _depth = 0;
            if (_depth > $util.recursionLimit)
                throw $Error("max depth exceeded");
            if (message.nickname != null && $Object.hasOwnProperty.call(message, "nickname") && message.nickname !== "")
                writer.uint32(/* id 1, wireType 2 =*/10).string(message.nickname);
            if (message.damage != null && $Object.hasOwnProperty.call(message, "damage") && (typeof message.damage === "object" ? message.damage.low || message.damage.high : message.damage !== 0))
                writer.uint32(/* id 2, wireType 0 =*/16).int64(message.damage);
            if (message.rank != null && $Object.hasOwnProperty.call(message, "rank") && message.rank !== 0)
                writer.uint32(/* id 3, wireType 0 =*/24).int32(message.rank);
            if (message.$unknowns != null && $Object.hasOwnProperty.call(message, "$unknowns"))
                for (let i = 0; i < message.$unknowns.length; ++i)
                    writer.raw(message.$unknowns[i]);
            return writer;
        };

        /**
         * Encodes the specified BossUserStats message, length delimited. Does not implicitly {@link realtime.BossUserStats.verify|verify} messages.
         * @function encodeDelimited
         * @memberof realtime.BossUserStats
         * @static
         * @param {realtime.BossUserStats.$Properties} message BossUserStats message or plain object to encode
         * @param {$protobuf.Writer} [writer] Writer to encode to
         * @returns {$protobuf.Writer} Writer
         */
        BossUserStats.encodeDelimited = function(message, writer) {
            return this.encode(message, (writer || $Writer.create()).fork()).ldelim();
        };

        /**
         * Decodes a BossUserStats message from the specified reader or buffer.
         * @function decode
         * @memberof realtime.BossUserStats
         * @static
         * @param {$protobuf.Reader|Uint8Array} reader Reader or buffer to decode from
         * @param {number} [length] Message length if known beforehand
         * @returns {realtime.BossUserStats & realtime.BossUserStats.$Shape} BossUserStats
         * @throws {Error} If the payload is not a reader or valid buffer
         * @throws {$protobuf.util.ProtocolError} If required fields are missing
         */
        BossUserStats.decode = function (reader, length, _end, _depth, _target) {
            if (!(reader instanceof $Reader))
                reader = $Reader.create(reader);
            if (_depth === $undefined)
                _depth = 0;
            if (_depth > $Reader.recursionLimit)
                throw $Error("max depth exceeded");
            let end, message, value;
            if (length === $undefined)
                end = reader.len;
            else {
                end = reader.pos + length;
                if (end > reader.len)
                    throw $RangeError("index out of range");
                length = reader.len;
                reader.len = end;
            }
            message = _target || new $root.realtime.BossUserStats();
            while (reader.pos < end) {
                let start = reader.pos;
                let tag = reader.tag();
                if (tag === _end) {
                    _end = $undefined;
                    break;
                }
                let wireType = tag & 7;
                switch (tag >>>= 3) {
                case 1: {
                        if (wireType !== 2)
                            break;
                        if ((value = reader.stringVerify()).length)
                            message.nickname = value;
                        else
                            delete message.nickname;
                        continue;
                    }
                case 2: {
                        if (wireType !== 0)
                            break;
                        if (typeof (value = reader.int64()) === "object" ? value.low || value.high : value !== 0)
                            message.damage = value;
                        else
                            delete message.damage;
                        continue;
                    }
                case 3: {
                        if (wireType !== 0)
                            break;
                        if (value = reader.int32())
                            message.rank = value;
                        else
                            delete message.rank;
                        continue;
                    }
                }
                reader.skipType(wireType, _depth, tag);
                if (!reader.discardUnknown) {
                    $util.makeProp(message, "$unknowns", false);
                    (message.$unknowns || (message.$unknowns = [])).push(reader.raw(start, reader.pos));
                }
            }
            if (length !== $undefined) {
                if (reader.pos !== end)
                    throw $RangeError("index out of range");
                reader.len = length;
            }
            if (_end !== $undefined)
                throw $Error("missing end group");
            return message;
        };

        /**
         * Decodes a BossUserStats message from the specified reader or buffer, length delimited.
         * @function decodeDelimited
         * @memberof realtime.BossUserStats
         * @static
         * @param {$protobuf.Reader|Uint8Array} reader Reader or buffer to decode from
         * @returns {realtime.BossUserStats & realtime.BossUserStats.$Shape} BossUserStats
         * @throws {Error} If the payload is not a reader or valid buffer
         * @throws {$protobuf.util.ProtocolError} If required fields are missing
         */
        BossUserStats.decodeDelimited = function(reader) {
            if (!(reader instanceof $Reader))
                reader = new $Reader(reader);
            return this.decode(reader, reader.size());
        };

        /**
         * Verifies a BossUserStats message.
         * @function verify
         * @memberof realtime.BossUserStats
         * @static
         * @param {Object.<string,*>} message Plain object to verify
         * @returns {string|null} `null` if valid, otherwise the reason why it is not
         */
        BossUserStats.verify = function (message, _depth) {
            if (typeof message !== "object" || message === null)
                return "object expected";
            if (_depth === $undefined)
                _depth = 0;
            if (_depth > $util.recursionLimit)
                return "max depth exceeded";
            if (message.nickname != null && $Object.hasOwnProperty.call(message, "nickname"))
                if (!$util.isString(message.nickname))
                    return "nickname: string expected";
            if (message.damage != null && $Object.hasOwnProperty.call(message, "damage"))
                if (!$util.isInteger(message.damage) && !(message.damage && $util.isInteger(message.damage.low) && $util.isInteger(message.damage.high)))
                    return "damage: integer|Long expected";
            if (message.rank != null && $Object.hasOwnProperty.call(message, "rank"))
                if (!$util.isInteger(message.rank))
                    return "rank: integer expected";
            return null;
        };

        /**
         * Creates a BossUserStats message from a plain object. Also converts values to their respective internal types.
         * @function fromObject
         * @memberof realtime.BossUserStats
         * @static
         * @param {Object.<string,*>} object Plain object
         * @returns {realtime.BossUserStats} BossUserStats
         */
        BossUserStats.fromObject = function (object, _depth) {
            if (object instanceof $root.realtime.BossUserStats)
                return object;
            if (!$util.isObject(object))
                throw $TypeError(".realtime.BossUserStats: object expected");
            if (_depth === $undefined)
                _depth = 0;
            if (_depth > $util.recursionLimit)
                throw $Error("max depth exceeded");
            let message = new $root.realtime.BossUserStats();
            if (object.nickname != null)
                if (typeof object.nickname !== "string" || object.nickname.length)
                    message.nickname = $String(object.nickname);
            if (object.damage != null)
                if (typeof object.damage === "object" ? object.damage.low || object.damage.high : $Number(object.damage) !== 0)
                    if ($util.Long)
                        message.damage = $util.Long.fromValue(object.damage, false);
                    else if (typeof object.damage === "string")
                        message.damage = $parseInt(object.damage, 10);
                    else if (typeof object.damage === "number")
                        message.damage = object.damage;
                    else if (typeof object.damage === "object")
                        message.damage = new $util.LongBits(object.damage.low >>> 0, object.damage.high >>> 0).toNumber();
            if (object.rank != null)
                if ($Number(object.rank) !== 0)
                    message.rank = object.rank | 0;
            return message;
        };

        /**
         * Creates a plain object from a BossUserStats message. Also converts values to other types if specified.
         * @function toObject
         * @memberof realtime.BossUserStats
         * @static
         * @param {realtime.BossUserStats} message BossUserStats
         * @param {$protobuf.IConversionOptions} [options] Conversion options
         * @returns {Object.<string,*>} Plain object
         */
        BossUserStats.toObject = function (message, options, _depth) {
            if (!options)
                options = {};
            if (_depth === $undefined)
                _depth = 0;
            if (_depth > $util.recursionLimit)
                throw $Error("max depth exceeded");
            let object = {};
            if (options.defaults) {
                object.nickname = "";
                if ($util.Long) {
                    let long = new $util.Long(0, 0, false);
                    object.damage = options.longs === $String ? long.toString() : options.longs === $Number ? long.toNumber() : typeof $BigInt !== "undefined" && options.longs === $BigInt ? long.toBigInt() : long;
                } else
                    object.damage = options.longs === $String ? "0" : typeof $BigInt !== "undefined" && options.longs === $BigInt ? $BigInt("0") : 0;
                object.rank = 0;
            }
            if (message.nickname != null && $Object.hasOwnProperty.call(message, "nickname"))
                object.nickname = message.nickname;
            if (message.damage != null && $Object.hasOwnProperty.call(message, "damage"))
                if (typeof $BigInt !== "undefined" && options.longs === $BigInt)
                    object.damage = typeof message.damage === "number" ? $BigInt(message.damage) : $util.Long.fromBits(message.damage.low >>> 0, message.damage.high >>> 0, false).toBigInt();
                else if (typeof message.damage === "number")
                    object.damage = options.longs === $String ? $String(message.damage) : message.damage;
                else
                    object.damage = options.longs === $String ? $util.Long.prototype.toString.call(message.damage) : options.longs === $Number ? new $util.LongBits(message.damage.low >>> 0, message.damage.high >>> 0).toNumber() : message.damage;
            if (message.rank != null && $Object.hasOwnProperty.call(message, "rank"))
                object.rank = message.rank;
            return object;
        };

        /**
         * Converts this BossUserStats to JSON.
         * @function toJSON
         * @memberof realtime.BossUserStats
         * @instance
         * @returns {Object.<string,*>} JSON object
         */
        BossUserStats.prototype.toJSON = function() {
            return BossUserStats.toObject(this, $protobuf.util.toJSONOptions);
        };

        /**
         * Gets the type url for BossUserStats
         * @function getTypeUrl
         * @memberof realtime.BossUserStats
         * @static
         * @param {string} [prefix] Custom type url prefix, defaults to `"type.googleapis.com"`
         * @returns {string} The type url
         */
        BossUserStats.getTypeUrl = function(prefix) {
            if (prefix === $undefined)
                prefix = "type.googleapis.com";
            return prefix + "/realtime.BossUserStats";
        };

        return BossUserStats;
    })();

    realtime.InventoryItem = (function() {

        /**
         * Properties of an InventoryItem.
         * @typedef {Object} realtime.InventoryItem.$Properties
         * @property {string|null} [itemId] InventoryItem itemId
         * @property {string|null} [instanceId] InventoryItem instanceId
         * @property {string|null} [name] InventoryItem name
         * @property {string|null} [slot] InventoryItem slot
         * @property {string|null} [rarity] InventoryItem rarity
         * @property {string|null} [imagePath] InventoryItem imagePath
         * @property {string|null} [imageAlt] InventoryItem imageAlt
         * @property {number|Long|null} [quantity] InventoryItem quantity
         * @property {boolean|null} [equipped] InventoryItem equipped
         * @property {number|null} [enhanceLevel] InventoryItem enhanceLevel
         * @property {boolean|null} [bound] InventoryItem bound
         * @property {boolean|null} [locked] InventoryItem locked
         * @property {number|Long|null} [attackPower] InventoryItem attackPower
         * @property {number|null} [armorPenPercent] InventoryItem armorPenPercent
         * @property {number|null} [critRate] InventoryItem critRate
         * @property {number|null} [critDamageMultiplier] InventoryItem critDamageMultiplier
         * @property {number|null} [partTypeDamageSoft] InventoryItem partTypeDamageSoft
         * @property {number|null} [partTypeDamageHeavy] InventoryItem partTypeDamageHeavy
         * @property {number|null} [partTypeDamageWeak] InventoryItem partTypeDamageWeak
         * @property {number|null} [magicProcRateBonus] InventoryItem magicProcRateBonus
         * @property {number|null} [magicDamageBonus] InventoryItem magicDamageBonus
         * @property {Array.<Uint8Array>} [$unknowns] Unknown fields preserved while decoding when enabled
         */

        /**
         * Properties of an InventoryItem.
         * @memberof realtime
         * @interface IInventoryItem
         * @augments realtime.InventoryItem.$Properties
         * @deprecated Use realtime.InventoryItem.$Properties instead.
         */

        /**
         * Shape of an InventoryItem.
         * @typedef {realtime.InventoryItem.$Properties} realtime.InventoryItem.$Shape
         */

        /**
         * Constructs a new InventoryItem.
         * @memberof realtime
         * @classdesc Represents an InventoryItem.
         * @constructor
         * @param {realtime.InventoryItem.$Properties=} [properties] Properties to set
         * @property {Array.<Uint8Array>} [$unknowns] Unknown fields preserved while decoding when enabled
         */
        const InventoryItem = function (properties) {
            if (properties)
                for (let keys = $Object.keys(properties), i = 0; i < keys.length; ++i)
                    if (properties[keys[i]] != null && keys[i] !== "__proto__")
                        this[keys[i]] = properties[keys[i]];
        };

        /**
         * InventoryItem itemId.
         * @member {string} itemId
         * @memberof realtime.InventoryItem
         * @instance
         */
        InventoryItem.prototype.itemId = "";

        /**
         * InventoryItem instanceId.
         * @member {string} instanceId
         * @memberof realtime.InventoryItem
         * @instance
         */
        InventoryItem.prototype.instanceId = "";

        /**
         * InventoryItem name.
         * @member {string} name
         * @memberof realtime.InventoryItem
         * @instance
         */
        InventoryItem.prototype.name = "";

        /**
         * InventoryItem slot.
         * @member {string} slot
         * @memberof realtime.InventoryItem
         * @instance
         */
        InventoryItem.prototype.slot = "";

        /**
         * InventoryItem rarity.
         * @member {string} rarity
         * @memberof realtime.InventoryItem
         * @instance
         */
        InventoryItem.prototype.rarity = "";

        /**
         * InventoryItem imagePath.
         * @member {string} imagePath
         * @memberof realtime.InventoryItem
         * @instance
         */
        InventoryItem.prototype.imagePath = "";

        /**
         * InventoryItem imageAlt.
         * @member {string} imageAlt
         * @memberof realtime.InventoryItem
         * @instance
         */
        InventoryItem.prototype.imageAlt = "";

        /**
         * InventoryItem quantity.
         * @member {number|Long} quantity
         * @memberof realtime.InventoryItem
         * @instance
         */
        InventoryItem.prototype.quantity = $util.Long ? $util.Long.fromBits(0,0,false) : 0;

        /**
         * InventoryItem equipped.
         * @member {boolean} equipped
         * @memberof realtime.InventoryItem
         * @instance
         */
        InventoryItem.prototype.equipped = false;

        /**
         * InventoryItem enhanceLevel.
         * @member {number} enhanceLevel
         * @memberof realtime.InventoryItem
         * @instance
         */
        InventoryItem.prototype.enhanceLevel = 0;

        /**
         * InventoryItem bound.
         * @member {boolean} bound
         * @memberof realtime.InventoryItem
         * @instance
         */
        InventoryItem.prototype.bound = false;

        /**
         * InventoryItem locked.
         * @member {boolean} locked
         * @memberof realtime.InventoryItem
         * @instance
         */
        InventoryItem.prototype.locked = false;

        /**
         * InventoryItem attackPower.
         * @member {number|Long} attackPower
         * @memberof realtime.InventoryItem
         * @instance
         */
        InventoryItem.prototype.attackPower = $util.Long ? $util.Long.fromBits(0,0,false) : 0;

        /**
         * InventoryItem armorPenPercent.
         * @member {number} armorPenPercent
         * @memberof realtime.InventoryItem
         * @instance
         */
        InventoryItem.prototype.armorPenPercent = 0;

        /**
         * InventoryItem critRate.
         * @member {number} critRate
         * @memberof realtime.InventoryItem
         * @instance
         */
        InventoryItem.prototype.critRate = 0;

        /**
         * InventoryItem critDamageMultiplier.
         * @member {number} critDamageMultiplier
         * @memberof realtime.InventoryItem
         * @instance
         */
        InventoryItem.prototype.critDamageMultiplier = 0;

        /**
         * InventoryItem partTypeDamageSoft.
         * @member {number} partTypeDamageSoft
         * @memberof realtime.InventoryItem
         * @instance
         */
        InventoryItem.prototype.partTypeDamageSoft = 0;

        /**
         * InventoryItem partTypeDamageHeavy.
         * @member {number} partTypeDamageHeavy
         * @memberof realtime.InventoryItem
         * @instance
         */
        InventoryItem.prototype.partTypeDamageHeavy = 0;

        /**
         * InventoryItem partTypeDamageWeak.
         * @member {number} partTypeDamageWeak
         * @memberof realtime.InventoryItem
         * @instance
         */
        InventoryItem.prototype.partTypeDamageWeak = 0;

        /**
         * InventoryItem magicProcRateBonus.
         * @member {number} magicProcRateBonus
         * @memberof realtime.InventoryItem
         * @instance
         */
        InventoryItem.prototype.magicProcRateBonus = 0;

        /**
         * InventoryItem magicDamageBonus.
         * @member {number} magicDamageBonus
         * @memberof realtime.InventoryItem
         * @instance
         */
        InventoryItem.prototype.magicDamageBonus = 0;

        /**
         * Creates a new InventoryItem instance using the specified properties.
         * @function create
         * @memberof realtime.InventoryItem
         * @static
         * @param {realtime.InventoryItem.$Properties=} [properties] Properties to set
         * @returns {realtime.InventoryItem} InventoryItem instance
         * @type {{
         *   (properties: realtime.InventoryItem.$Shape): realtime.InventoryItem & realtime.InventoryItem.$Shape;
         *   (properties?: realtime.InventoryItem.$Properties): realtime.InventoryItem;
         * }}
         */
        InventoryItem.create = function(properties) {
            return new InventoryItem(properties);
        };

        /**
         * Encodes the specified InventoryItem message. Does not implicitly {@link realtime.InventoryItem.verify|verify} messages.
         * @function encode
         * @memberof realtime.InventoryItem
         * @static
         * @param {realtime.InventoryItem.$Properties} message InventoryItem message or plain object to encode
         * @param {$protobuf.Writer} [writer] Writer to encode to
         * @returns {$protobuf.Writer} Writer
         */
        InventoryItem.encode = function (message, writer, _depth) {
            if (!writer)
                writer = $Writer.create();
            if (_depth === $undefined)
                _depth = 0;
            if (_depth > $util.recursionLimit)
                throw $Error("max depth exceeded");
            if (message.itemId != null && $Object.hasOwnProperty.call(message, "itemId") && message.itemId !== "")
                writer.uint32(/* id 1, wireType 2 =*/10).string(message.itemId);
            if (message.instanceId != null && $Object.hasOwnProperty.call(message, "instanceId") && message.instanceId !== "")
                writer.uint32(/* id 2, wireType 2 =*/18).string(message.instanceId);
            if (message.name != null && $Object.hasOwnProperty.call(message, "name") && message.name !== "")
                writer.uint32(/* id 3, wireType 2 =*/26).string(message.name);
            if (message.slot != null && $Object.hasOwnProperty.call(message, "slot") && message.slot !== "")
                writer.uint32(/* id 4, wireType 2 =*/34).string(message.slot);
            if (message.rarity != null && $Object.hasOwnProperty.call(message, "rarity") && message.rarity !== "")
                writer.uint32(/* id 5, wireType 2 =*/42).string(message.rarity);
            if (message.imagePath != null && $Object.hasOwnProperty.call(message, "imagePath") && message.imagePath !== "")
                writer.uint32(/* id 6, wireType 2 =*/50).string(message.imagePath);
            if (message.imageAlt != null && $Object.hasOwnProperty.call(message, "imageAlt") && message.imageAlt !== "")
                writer.uint32(/* id 7, wireType 2 =*/58).string(message.imageAlt);
            if (message.quantity != null && $Object.hasOwnProperty.call(message, "quantity") && (typeof message.quantity === "object" ? message.quantity.low || message.quantity.high : message.quantity !== 0))
                writer.uint32(/* id 8, wireType 0 =*/64).int64(message.quantity);
            if (message.equipped != null && $Object.hasOwnProperty.call(message, "equipped") && message.equipped !== false)
                writer.uint32(/* id 9, wireType 0 =*/72).bool(message.equipped);
            if (message.enhanceLevel != null && $Object.hasOwnProperty.call(message, "enhanceLevel") && message.enhanceLevel !== 0)
                writer.uint32(/* id 10, wireType 0 =*/80).int32(message.enhanceLevel);
            if (message.bound != null && $Object.hasOwnProperty.call(message, "bound") && message.bound !== false)
                writer.uint32(/* id 11, wireType 0 =*/88).bool(message.bound);
            if (message.locked != null && $Object.hasOwnProperty.call(message, "locked") && message.locked !== false)
                writer.uint32(/* id 12, wireType 0 =*/96).bool(message.locked);
            if (message.attackPower != null && $Object.hasOwnProperty.call(message, "attackPower") && (typeof message.attackPower === "object" ? message.attackPower.low || message.attackPower.high : message.attackPower !== 0))
                writer.uint32(/* id 13, wireType 0 =*/104).int64(message.attackPower);
            if (message.armorPenPercent != null && $Object.hasOwnProperty.call(message, "armorPenPercent") && !$Object.is(message.armorPenPercent, 0))
                writer.uint32(/* id 14, wireType 1 =*/113).double(message.armorPenPercent);
            if (message.critRate != null && $Object.hasOwnProperty.call(message, "critRate") && !$Object.is(message.critRate, 0))
                writer.uint32(/* id 15, wireType 1 =*/121).double(message.critRate);
            if (message.critDamageMultiplier != null && $Object.hasOwnProperty.call(message, "critDamageMultiplier") && !$Object.is(message.critDamageMultiplier, 0))
                writer.uint32(/* id 16, wireType 1 =*/129).double(message.critDamageMultiplier);
            if (message.partTypeDamageSoft != null && $Object.hasOwnProperty.call(message, "partTypeDamageSoft") && !$Object.is(message.partTypeDamageSoft, 0))
                writer.uint32(/* id 17, wireType 1 =*/137).double(message.partTypeDamageSoft);
            if (message.partTypeDamageHeavy != null && $Object.hasOwnProperty.call(message, "partTypeDamageHeavy") && !$Object.is(message.partTypeDamageHeavy, 0))
                writer.uint32(/* id 18, wireType 1 =*/145).double(message.partTypeDamageHeavy);
            if (message.partTypeDamageWeak != null && $Object.hasOwnProperty.call(message, "partTypeDamageWeak") && !$Object.is(message.partTypeDamageWeak, 0))
                writer.uint32(/* id 19, wireType 1 =*/153).double(message.partTypeDamageWeak);
            if (message.magicProcRateBonus != null && $Object.hasOwnProperty.call(message, "magicProcRateBonus") && !$Object.is(message.magicProcRateBonus, 0))
                writer.uint32(/* id 20, wireType 1 =*/161).double(message.magicProcRateBonus);
            if (message.magicDamageBonus != null && $Object.hasOwnProperty.call(message, "magicDamageBonus") && !$Object.is(message.magicDamageBonus, 0))
                writer.uint32(/* id 21, wireType 1 =*/169).double(message.magicDamageBonus);
            if (message.$unknowns != null && $Object.hasOwnProperty.call(message, "$unknowns"))
                for (let i = 0; i < message.$unknowns.length; ++i)
                    writer.raw(message.$unknowns[i]);
            return writer;
        };

        /**
         * Encodes the specified InventoryItem message, length delimited. Does not implicitly {@link realtime.InventoryItem.verify|verify} messages.
         * @function encodeDelimited
         * @memberof realtime.InventoryItem
         * @static
         * @param {realtime.InventoryItem.$Properties} message InventoryItem message or plain object to encode
         * @param {$protobuf.Writer} [writer] Writer to encode to
         * @returns {$protobuf.Writer} Writer
         */
        InventoryItem.encodeDelimited = function(message, writer) {
            return this.encode(message, (writer || $Writer.create()).fork()).ldelim();
        };

        /**
         * Decodes an InventoryItem message from the specified reader or buffer.
         * @function decode
         * @memberof realtime.InventoryItem
         * @static
         * @param {$protobuf.Reader|Uint8Array} reader Reader or buffer to decode from
         * @param {number} [length] Message length if known beforehand
         * @returns {realtime.InventoryItem & realtime.InventoryItem.$Shape} InventoryItem
         * @throws {Error} If the payload is not a reader or valid buffer
         * @throws {$protobuf.util.ProtocolError} If required fields are missing
         */
        InventoryItem.decode = function (reader, length, _end, _depth, _target) {
            if (!(reader instanceof $Reader))
                reader = $Reader.create(reader);
            if (_depth === $undefined)
                _depth = 0;
            if (_depth > $Reader.recursionLimit)
                throw $Error("max depth exceeded");
            let end, message, value;
            if (length === $undefined)
                end = reader.len;
            else {
                end = reader.pos + length;
                if (end > reader.len)
                    throw $RangeError("index out of range");
                length = reader.len;
                reader.len = end;
            }
            message = _target || new $root.realtime.InventoryItem();
            while (reader.pos < end) {
                let start = reader.pos;
                let tag = reader.tag();
                if (tag === _end) {
                    _end = $undefined;
                    break;
                }
                let wireType = tag & 7;
                switch (tag >>>= 3) {
                case 1: {
                        if (wireType !== 2)
                            break;
                        if ((value = reader.stringVerify()).length)
                            message.itemId = value;
                        else
                            delete message.itemId;
                        continue;
                    }
                case 2: {
                        if (wireType !== 2)
                            break;
                        if ((value = reader.stringVerify()).length)
                            message.instanceId = value;
                        else
                            delete message.instanceId;
                        continue;
                    }
                case 3: {
                        if (wireType !== 2)
                            break;
                        if ((value = reader.stringVerify()).length)
                            message.name = value;
                        else
                            delete message.name;
                        continue;
                    }
                case 4: {
                        if (wireType !== 2)
                            break;
                        if ((value = reader.stringVerify()).length)
                            message.slot = value;
                        else
                            delete message.slot;
                        continue;
                    }
                case 5: {
                        if (wireType !== 2)
                            break;
                        if ((value = reader.stringVerify()).length)
                            message.rarity = value;
                        else
                            delete message.rarity;
                        continue;
                    }
                case 6: {
                        if (wireType !== 2)
                            break;
                        if ((value = reader.stringVerify()).length)
                            message.imagePath = value;
                        else
                            delete message.imagePath;
                        continue;
                    }
                case 7: {
                        if (wireType !== 2)
                            break;
                        if ((value = reader.stringVerify()).length)
                            message.imageAlt = value;
                        else
                            delete message.imageAlt;
                        continue;
                    }
                case 8: {
                        if (wireType !== 0)
                            break;
                        if (typeof (value = reader.int64()) === "object" ? value.low || value.high : value !== 0)
                            message.quantity = value;
                        else
                            delete message.quantity;
                        continue;
                    }
                case 9: {
                        if (wireType !== 0)
                            break;
                        if (value = reader.bool())
                            message.equipped = value;
                        else
                            delete message.equipped;
                        continue;
                    }
                case 10: {
                        if (wireType !== 0)
                            break;
                        if (value = reader.int32())
                            message.enhanceLevel = value;
                        else
                            delete message.enhanceLevel;
                        continue;
                    }
                case 11: {
                        if (wireType !== 0)
                            break;
                        if (value = reader.bool())
                            message.bound = value;
                        else
                            delete message.bound;
                        continue;
                    }
                case 12: {
                        if (wireType !== 0)
                            break;
                        if (value = reader.bool())
                            message.locked = value;
                        else
                            delete message.locked;
                        continue;
                    }
                case 13: {
                        if (wireType !== 0)
                            break;
                        if (typeof (value = reader.int64()) === "object" ? value.low || value.high : value !== 0)
                            message.attackPower = value;
                        else
                            delete message.attackPower;
                        continue;
                    }
                case 14: {
                        if (wireType !== 1)
                            break;
                        if (!$Object.is(value = reader.double(), 0))
                            message.armorPenPercent = value;
                        else
                            delete message.armorPenPercent;
                        continue;
                    }
                case 15: {
                        if (wireType !== 1)
                            break;
                        if (!$Object.is(value = reader.double(), 0))
                            message.critRate = value;
                        else
                            delete message.critRate;
                        continue;
                    }
                case 16: {
                        if (wireType !== 1)
                            break;
                        if (!$Object.is(value = reader.double(), 0))
                            message.critDamageMultiplier = value;
                        else
                            delete message.critDamageMultiplier;
                        continue;
                    }
                case 17: {
                        if (wireType !== 1)
                            break;
                        if (!$Object.is(value = reader.double(), 0))
                            message.partTypeDamageSoft = value;
                        else
                            delete message.partTypeDamageSoft;
                        continue;
                    }
                case 18: {
                        if (wireType !== 1)
                            break;
                        if (!$Object.is(value = reader.double(), 0))
                            message.partTypeDamageHeavy = value;
                        else
                            delete message.partTypeDamageHeavy;
                        continue;
                    }
                case 19: {
                        if (wireType !== 1)
                            break;
                        if (!$Object.is(value = reader.double(), 0))
                            message.partTypeDamageWeak = value;
                        else
                            delete message.partTypeDamageWeak;
                        continue;
                    }
                case 20: {
                        if (wireType !== 1)
                            break;
                        if (!$Object.is(value = reader.double(), 0))
                            message.magicProcRateBonus = value;
                        else
                            delete message.magicProcRateBonus;
                        continue;
                    }
                case 21: {
                        if (wireType !== 1)
                            break;
                        if (!$Object.is(value = reader.double(), 0))
                            message.magicDamageBonus = value;
                        else
                            delete message.magicDamageBonus;
                        continue;
                    }
                }
                reader.skipType(wireType, _depth, tag);
                if (!reader.discardUnknown) {
                    $util.makeProp(message, "$unknowns", false);
                    (message.$unknowns || (message.$unknowns = [])).push(reader.raw(start, reader.pos));
                }
            }
            if (length !== $undefined) {
                if (reader.pos !== end)
                    throw $RangeError("index out of range");
                reader.len = length;
            }
            if (_end !== $undefined)
                throw $Error("missing end group");
            return message;
        };

        /**
         * Decodes an InventoryItem message from the specified reader or buffer, length delimited.
         * @function decodeDelimited
         * @memberof realtime.InventoryItem
         * @static
         * @param {$protobuf.Reader|Uint8Array} reader Reader or buffer to decode from
         * @returns {realtime.InventoryItem & realtime.InventoryItem.$Shape} InventoryItem
         * @throws {Error} If the payload is not a reader or valid buffer
         * @throws {$protobuf.util.ProtocolError} If required fields are missing
         */
        InventoryItem.decodeDelimited = function(reader) {
            if (!(reader instanceof $Reader))
                reader = new $Reader(reader);
            return this.decode(reader, reader.size());
        };

        /**
         * Verifies an InventoryItem message.
         * @function verify
         * @memberof realtime.InventoryItem
         * @static
         * @param {Object.<string,*>} message Plain object to verify
         * @returns {string|null} `null` if valid, otherwise the reason why it is not
         */
        InventoryItem.verify = function (message, _depth) {
            if (typeof message !== "object" || message === null)
                return "object expected";
            if (_depth === $undefined)
                _depth = 0;
            if (_depth > $util.recursionLimit)
                return "max depth exceeded";
            if (message.itemId != null && $Object.hasOwnProperty.call(message, "itemId"))
                if (!$util.isString(message.itemId))
                    return "itemId: string expected";
            if (message.instanceId != null && $Object.hasOwnProperty.call(message, "instanceId"))
                if (!$util.isString(message.instanceId))
                    return "instanceId: string expected";
            if (message.name != null && $Object.hasOwnProperty.call(message, "name"))
                if (!$util.isString(message.name))
                    return "name: string expected";
            if (message.slot != null && $Object.hasOwnProperty.call(message, "slot"))
                if (!$util.isString(message.slot))
                    return "slot: string expected";
            if (message.rarity != null && $Object.hasOwnProperty.call(message, "rarity"))
                if (!$util.isString(message.rarity))
                    return "rarity: string expected";
            if (message.imagePath != null && $Object.hasOwnProperty.call(message, "imagePath"))
                if (!$util.isString(message.imagePath))
                    return "imagePath: string expected";
            if (message.imageAlt != null && $Object.hasOwnProperty.call(message, "imageAlt"))
                if (!$util.isString(message.imageAlt))
                    return "imageAlt: string expected";
            if (message.quantity != null && $Object.hasOwnProperty.call(message, "quantity"))
                if (!$util.isInteger(message.quantity) && !(message.quantity && $util.isInteger(message.quantity.low) && $util.isInteger(message.quantity.high)))
                    return "quantity: integer|Long expected";
            if (message.equipped != null && $Object.hasOwnProperty.call(message, "equipped"))
                if (typeof message.equipped !== "boolean")
                    return "equipped: boolean expected";
            if (message.enhanceLevel != null && $Object.hasOwnProperty.call(message, "enhanceLevel"))
                if (!$util.isInteger(message.enhanceLevel))
                    return "enhanceLevel: integer expected";
            if (message.bound != null && $Object.hasOwnProperty.call(message, "bound"))
                if (typeof message.bound !== "boolean")
                    return "bound: boolean expected";
            if (message.locked != null && $Object.hasOwnProperty.call(message, "locked"))
                if (typeof message.locked !== "boolean")
                    return "locked: boolean expected";
            if (message.attackPower != null && $Object.hasOwnProperty.call(message, "attackPower"))
                if (!$util.isInteger(message.attackPower) && !(message.attackPower && $util.isInteger(message.attackPower.low) && $util.isInteger(message.attackPower.high)))
                    return "attackPower: integer|Long expected";
            if (message.armorPenPercent != null && $Object.hasOwnProperty.call(message, "armorPenPercent"))
                if (typeof message.armorPenPercent !== "number")
                    return "armorPenPercent: number expected";
            if (message.critRate != null && $Object.hasOwnProperty.call(message, "critRate"))
                if (typeof message.critRate !== "number")
                    return "critRate: number expected";
            if (message.critDamageMultiplier != null && $Object.hasOwnProperty.call(message, "critDamageMultiplier"))
                if (typeof message.critDamageMultiplier !== "number")
                    return "critDamageMultiplier: number expected";
            if (message.partTypeDamageSoft != null && $Object.hasOwnProperty.call(message, "partTypeDamageSoft"))
                if (typeof message.partTypeDamageSoft !== "number")
                    return "partTypeDamageSoft: number expected";
            if (message.partTypeDamageHeavy != null && $Object.hasOwnProperty.call(message, "partTypeDamageHeavy"))
                if (typeof message.partTypeDamageHeavy !== "number")
                    return "partTypeDamageHeavy: number expected";
            if (message.partTypeDamageWeak != null && $Object.hasOwnProperty.call(message, "partTypeDamageWeak"))
                if (typeof message.partTypeDamageWeak !== "number")
                    return "partTypeDamageWeak: number expected";
            if (message.magicProcRateBonus != null && $Object.hasOwnProperty.call(message, "magicProcRateBonus"))
                if (typeof message.magicProcRateBonus !== "number")
                    return "magicProcRateBonus: number expected";
            if (message.magicDamageBonus != null && $Object.hasOwnProperty.call(message, "magicDamageBonus"))
                if (typeof message.magicDamageBonus !== "number")
                    return "magicDamageBonus: number expected";
            return null;
        };

        /**
         * Creates an InventoryItem message from a plain object. Also converts values to their respective internal types.
         * @function fromObject
         * @memberof realtime.InventoryItem
         * @static
         * @param {Object.<string,*>} object Plain object
         * @returns {realtime.InventoryItem} InventoryItem
         */
        InventoryItem.fromObject = function (object, _depth) {
            if (object instanceof $root.realtime.InventoryItem)
                return object;
            if (!$util.isObject(object))
                throw $TypeError(".realtime.InventoryItem: object expected");
            if (_depth === $undefined)
                _depth = 0;
            if (_depth > $util.recursionLimit)
                throw $Error("max depth exceeded");
            let message = new $root.realtime.InventoryItem();
            if (object.itemId != null)
                if (typeof object.itemId !== "string" || object.itemId.length)
                    message.itemId = $String(object.itemId);
            if (object.instanceId != null)
                if (typeof object.instanceId !== "string" || object.instanceId.length)
                    message.instanceId = $String(object.instanceId);
            if (object.name != null)
                if (typeof object.name !== "string" || object.name.length)
                    message.name = $String(object.name);
            if (object.slot != null)
                if (typeof object.slot !== "string" || object.slot.length)
                    message.slot = $String(object.slot);
            if (object.rarity != null)
                if (typeof object.rarity !== "string" || object.rarity.length)
                    message.rarity = $String(object.rarity);
            if (object.imagePath != null)
                if (typeof object.imagePath !== "string" || object.imagePath.length)
                    message.imagePath = $String(object.imagePath);
            if (object.imageAlt != null)
                if (typeof object.imageAlt !== "string" || object.imageAlt.length)
                    message.imageAlt = $String(object.imageAlt);
            if (object.quantity != null)
                if (typeof object.quantity === "object" ? object.quantity.low || object.quantity.high : $Number(object.quantity) !== 0)
                    if ($util.Long)
                        message.quantity = $util.Long.fromValue(object.quantity, false);
                    else if (typeof object.quantity === "string")
                        message.quantity = $parseInt(object.quantity, 10);
                    else if (typeof object.quantity === "number")
                        message.quantity = object.quantity;
                    else if (typeof object.quantity === "object")
                        message.quantity = new $util.LongBits(object.quantity.low >>> 0, object.quantity.high >>> 0).toNumber();
            if (object.equipped != null)
                if (object.equipped)
                    message.equipped = $Boolean(object.equipped);
            if (object.enhanceLevel != null)
                if ($Number(object.enhanceLevel) !== 0)
                    message.enhanceLevel = object.enhanceLevel | 0;
            if (object.bound != null)
                if (object.bound)
                    message.bound = $Boolean(object.bound);
            if (object.locked != null)
                if (object.locked)
                    message.locked = $Boolean(object.locked);
            if (object.attackPower != null)
                if (typeof object.attackPower === "object" ? object.attackPower.low || object.attackPower.high : $Number(object.attackPower) !== 0)
                    if ($util.Long)
                        message.attackPower = $util.Long.fromValue(object.attackPower, false);
                    else if (typeof object.attackPower === "string")
                        message.attackPower = $parseInt(object.attackPower, 10);
                    else if (typeof object.attackPower === "number")
                        message.attackPower = object.attackPower;
                    else if (typeof object.attackPower === "object")
                        message.attackPower = new $util.LongBits(object.attackPower.low >>> 0, object.attackPower.high >>> 0).toNumber();
            if (object.armorPenPercent != null)
                if (!$Object.is($Number(object.armorPenPercent), 0))
                    message.armorPenPercent = $Number(object.armorPenPercent);
            if (object.critRate != null)
                if (!$Object.is($Number(object.critRate), 0))
                    message.critRate = $Number(object.critRate);
            if (object.critDamageMultiplier != null)
                if (!$Object.is($Number(object.critDamageMultiplier), 0))
                    message.critDamageMultiplier = $Number(object.critDamageMultiplier);
            if (object.partTypeDamageSoft != null)
                if (!$Object.is($Number(object.partTypeDamageSoft), 0))
                    message.partTypeDamageSoft = $Number(object.partTypeDamageSoft);
            if (object.partTypeDamageHeavy != null)
                if (!$Object.is($Number(object.partTypeDamageHeavy), 0))
                    message.partTypeDamageHeavy = $Number(object.partTypeDamageHeavy);
            if (object.partTypeDamageWeak != null)
                if (!$Object.is($Number(object.partTypeDamageWeak), 0))
                    message.partTypeDamageWeak = $Number(object.partTypeDamageWeak);
            if (object.magicProcRateBonus != null)
                if (!$Object.is($Number(object.magicProcRateBonus), 0))
                    message.magicProcRateBonus = $Number(object.magicProcRateBonus);
            if (object.magicDamageBonus != null)
                if (!$Object.is($Number(object.magicDamageBonus), 0))
                    message.magicDamageBonus = $Number(object.magicDamageBonus);
            return message;
        };

        /**
         * Creates a plain object from an InventoryItem message. Also converts values to other types if specified.
         * @function toObject
         * @memberof realtime.InventoryItem
         * @static
         * @param {realtime.InventoryItem} message InventoryItem
         * @param {$protobuf.IConversionOptions} [options] Conversion options
         * @returns {Object.<string,*>} Plain object
         */
        InventoryItem.toObject = function (message, options, _depth) {
            if (!options)
                options = {};
            if (_depth === $undefined)
                _depth = 0;
            if (_depth > $util.recursionLimit)
                throw $Error("max depth exceeded");
            let object = {};
            if (options.defaults) {
                object.itemId = "";
                object.instanceId = "";
                object.name = "";
                object.slot = "";
                object.rarity = "";
                object.imagePath = "";
                object.imageAlt = "";
                if ($util.Long) {
                    let long = new $util.Long(0, 0, false);
                    object.quantity = options.longs === $String ? long.toString() : options.longs === $Number ? long.toNumber() : typeof $BigInt !== "undefined" && options.longs === $BigInt ? long.toBigInt() : long;
                } else
                    object.quantity = options.longs === $String ? "0" : typeof $BigInt !== "undefined" && options.longs === $BigInt ? $BigInt("0") : 0;
                object.equipped = false;
                object.enhanceLevel = 0;
                object.bound = false;
                object.locked = false;
                if ($util.Long) {
                    let long = new $util.Long(0, 0, false);
                    object.attackPower = options.longs === $String ? long.toString() : options.longs === $Number ? long.toNumber() : typeof $BigInt !== "undefined" && options.longs === $BigInt ? long.toBigInt() : long;
                } else
                    object.attackPower = options.longs === $String ? "0" : typeof $BigInt !== "undefined" && options.longs === $BigInt ? $BigInt("0") : 0;
                object.armorPenPercent = 0;
                object.critRate = 0;
                object.critDamageMultiplier = 0;
                object.partTypeDamageSoft = 0;
                object.partTypeDamageHeavy = 0;
                object.partTypeDamageWeak = 0;
                object.magicProcRateBonus = 0;
                object.magicDamageBonus = 0;
            }
            if (message.itemId != null && $Object.hasOwnProperty.call(message, "itemId"))
                object.itemId = message.itemId;
            if (message.instanceId != null && $Object.hasOwnProperty.call(message, "instanceId"))
                object.instanceId = message.instanceId;
            if (message.name != null && $Object.hasOwnProperty.call(message, "name"))
                object.name = message.name;
            if (message.slot != null && $Object.hasOwnProperty.call(message, "slot"))
                object.slot = message.slot;
            if (message.rarity != null && $Object.hasOwnProperty.call(message, "rarity"))
                object.rarity = message.rarity;
            if (message.imagePath != null && $Object.hasOwnProperty.call(message, "imagePath"))
                object.imagePath = message.imagePath;
            if (message.imageAlt != null && $Object.hasOwnProperty.call(message, "imageAlt"))
                object.imageAlt = message.imageAlt;
            if (message.quantity != null && $Object.hasOwnProperty.call(message, "quantity"))
                if (typeof $BigInt !== "undefined" && options.longs === $BigInt)
                    object.quantity = typeof message.quantity === "number" ? $BigInt(message.quantity) : $util.Long.fromBits(message.quantity.low >>> 0, message.quantity.high >>> 0, false).toBigInt();
                else if (typeof message.quantity === "number")
                    object.quantity = options.longs === $String ? $String(message.quantity) : message.quantity;
                else
                    object.quantity = options.longs === $String ? $util.Long.prototype.toString.call(message.quantity) : options.longs === $Number ? new $util.LongBits(message.quantity.low >>> 0, message.quantity.high >>> 0).toNumber() : message.quantity;
            if (message.equipped != null && $Object.hasOwnProperty.call(message, "equipped"))
                object.equipped = message.equipped;
            if (message.enhanceLevel != null && $Object.hasOwnProperty.call(message, "enhanceLevel"))
                object.enhanceLevel = message.enhanceLevel;
            if (message.bound != null && $Object.hasOwnProperty.call(message, "bound"))
                object.bound = message.bound;
            if (message.locked != null && $Object.hasOwnProperty.call(message, "locked"))
                object.locked = message.locked;
            if (message.attackPower != null && $Object.hasOwnProperty.call(message, "attackPower"))
                if (typeof $BigInt !== "undefined" && options.longs === $BigInt)
                    object.attackPower = typeof message.attackPower === "number" ? $BigInt(message.attackPower) : $util.Long.fromBits(message.attackPower.low >>> 0, message.attackPower.high >>> 0, false).toBigInt();
                else if (typeof message.attackPower === "number")
                    object.attackPower = options.longs === $String ? $String(message.attackPower) : message.attackPower;
                else
                    object.attackPower = options.longs === $String ? $util.Long.prototype.toString.call(message.attackPower) : options.longs === $Number ? new $util.LongBits(message.attackPower.low >>> 0, message.attackPower.high >>> 0).toNumber() : message.attackPower;
            if (message.armorPenPercent != null && $Object.hasOwnProperty.call(message, "armorPenPercent"))
                object.armorPenPercent = options.json && !$isFinite(message.armorPenPercent) ? $String(message.armorPenPercent) : message.armorPenPercent;
            if (message.critRate != null && $Object.hasOwnProperty.call(message, "critRate"))
                object.critRate = options.json && !$isFinite(message.critRate) ? $String(message.critRate) : message.critRate;
            if (message.critDamageMultiplier != null && $Object.hasOwnProperty.call(message, "critDamageMultiplier"))
                object.critDamageMultiplier = options.json && !$isFinite(message.critDamageMultiplier) ? $String(message.critDamageMultiplier) : message.critDamageMultiplier;
            if (message.partTypeDamageSoft != null && $Object.hasOwnProperty.call(message, "partTypeDamageSoft"))
                object.partTypeDamageSoft = options.json && !$isFinite(message.partTypeDamageSoft) ? $String(message.partTypeDamageSoft) : message.partTypeDamageSoft;
            if (message.partTypeDamageHeavy != null && $Object.hasOwnProperty.call(message, "partTypeDamageHeavy"))
                object.partTypeDamageHeavy = options.json && !$isFinite(message.partTypeDamageHeavy) ? $String(message.partTypeDamageHeavy) : message.partTypeDamageHeavy;
            if (message.partTypeDamageWeak != null && $Object.hasOwnProperty.call(message, "partTypeDamageWeak"))
                object.partTypeDamageWeak = options.json && !$isFinite(message.partTypeDamageWeak) ? $String(message.partTypeDamageWeak) : message.partTypeDamageWeak;
            if (message.magicProcRateBonus != null && $Object.hasOwnProperty.call(message, "magicProcRateBonus"))
                object.magicProcRateBonus = options.json && !$isFinite(message.magicProcRateBonus) ? $String(message.magicProcRateBonus) : message.magicProcRateBonus;
            if (message.magicDamageBonus != null && $Object.hasOwnProperty.call(message, "magicDamageBonus"))
                object.magicDamageBonus = options.json && !$isFinite(message.magicDamageBonus) ? $String(message.magicDamageBonus) : message.magicDamageBonus;
            return object;
        };

        /**
         * Converts this InventoryItem to JSON.
         * @function toJSON
         * @memberof realtime.InventoryItem
         * @instance
         * @returns {Object.<string,*>} JSON object
         */
        InventoryItem.prototype.toJSON = function() {
            return InventoryItem.toObject(this, $protobuf.util.toJSONOptions);
        };

        /**
         * Gets the type url for InventoryItem
         * @function getTypeUrl
         * @memberof realtime.InventoryItem
         * @static
         * @param {string} [prefix] Custom type url prefix, defaults to `"type.googleapis.com"`
         * @returns {string} The type url
         */
        InventoryItem.getTypeUrl = function(prefix) {
            if (prefix === $undefined)
                prefix = "type.googleapis.com";
            return prefix + "/realtime.InventoryItem";
        };

        return InventoryItem;
    })();

    realtime.Loadout = (function() {

        /**
         * Properties of a Loadout.
         * @typedef {Object} realtime.Loadout.$Properties
         * @property {realtime.InventoryItem.$Properties|null} [weapon] Loadout weapon
         * @property {realtime.InventoryItem.$Properties|null} [helmet] Loadout helmet
         * @property {realtime.InventoryItem.$Properties|null} [chest] Loadout chest
         * @property {realtime.InventoryItem.$Properties|null} [gloves] Loadout gloves
         * @property {realtime.InventoryItem.$Properties|null} [legs] Loadout legs
         * @property {realtime.InventoryItem.$Properties|null} [accessory] Loadout accessory
         * @property {Array.<Uint8Array>} [$unknowns] Unknown fields preserved while decoding when enabled
         */

        /**
         * Properties of a Loadout.
         * @memberof realtime
         * @interface ILoadout
         * @augments realtime.Loadout.$Properties
         * @deprecated Use realtime.Loadout.$Properties instead.
         */

        /**
         * Shape of a Loadout.
         * @typedef {realtime.Loadout.$Properties} realtime.Loadout.$Shape
         */

        /**
         * Constructs a new Loadout.
         * @memberof realtime
         * @classdesc Represents a Loadout.
         * @constructor
         * @param {realtime.Loadout.$Properties=} [properties] Properties to set
         * @property {Array.<Uint8Array>} [$unknowns] Unknown fields preserved while decoding when enabled
         */
        const Loadout = function (properties) {
            if (properties)
                for (let keys = $Object.keys(properties), i = 0; i < keys.length; ++i)
                    if (properties[keys[i]] != null && keys[i] !== "__proto__")
                        this[keys[i]] = properties[keys[i]];
        };

        /**
         * Loadout weapon.
         * @member {realtime.InventoryItem.$Properties|null|undefined} weapon
         * @memberof realtime.Loadout
         * @instance
         */
        Loadout.prototype.weapon = null;

        /**
         * Loadout helmet.
         * @member {realtime.InventoryItem.$Properties|null|undefined} helmet
         * @memberof realtime.Loadout
         * @instance
         */
        Loadout.prototype.helmet = null;

        /**
         * Loadout chest.
         * @member {realtime.InventoryItem.$Properties|null|undefined} chest
         * @memberof realtime.Loadout
         * @instance
         */
        Loadout.prototype.chest = null;

        /**
         * Loadout gloves.
         * @member {realtime.InventoryItem.$Properties|null|undefined} gloves
         * @memberof realtime.Loadout
         * @instance
         */
        Loadout.prototype.gloves = null;

        /**
         * Loadout legs.
         * @member {realtime.InventoryItem.$Properties|null|undefined} legs
         * @memberof realtime.Loadout
         * @instance
         */
        Loadout.prototype.legs = null;

        /**
         * Loadout accessory.
         * @member {realtime.InventoryItem.$Properties|null|undefined} accessory
         * @memberof realtime.Loadout
         * @instance
         */
        Loadout.prototype.accessory = null;

        /**
         * Creates a new Loadout instance using the specified properties.
         * @function create
         * @memberof realtime.Loadout
         * @static
         * @param {realtime.Loadout.$Properties=} [properties] Properties to set
         * @returns {realtime.Loadout} Loadout instance
         * @type {{
         *   (properties: realtime.Loadout.$Shape): realtime.Loadout & realtime.Loadout.$Shape;
         *   (properties?: realtime.Loadout.$Properties): realtime.Loadout;
         * }}
         */
        Loadout.create = function(properties) {
            return new Loadout(properties);
        };

        /**
         * Encodes the specified Loadout message. Does not implicitly {@link realtime.Loadout.verify|verify} messages.
         * @function encode
         * @memberof realtime.Loadout
         * @static
         * @param {realtime.Loadout.$Properties} message Loadout message or plain object to encode
         * @param {$protobuf.Writer} [writer] Writer to encode to
         * @returns {$protobuf.Writer} Writer
         */
        Loadout.encode = function (message, writer, _depth) {
            if (!writer)
                writer = $Writer.create();
            if (_depth === $undefined)
                _depth = 0;
            if (_depth > $util.recursionLimit)
                throw $Error("max depth exceeded");
            if (message.weapon != null && $Object.hasOwnProperty.call(message, "weapon"))
                $root.realtime.InventoryItem.encode(message.weapon, writer.uint32(/* id 1, wireType 2 =*/10).fork(), _depth + 1).ldelim();
            if (message.helmet != null && $Object.hasOwnProperty.call(message, "helmet"))
                $root.realtime.InventoryItem.encode(message.helmet, writer.uint32(/* id 2, wireType 2 =*/18).fork(), _depth + 1).ldelim();
            if (message.chest != null && $Object.hasOwnProperty.call(message, "chest"))
                $root.realtime.InventoryItem.encode(message.chest, writer.uint32(/* id 3, wireType 2 =*/26).fork(), _depth + 1).ldelim();
            if (message.gloves != null && $Object.hasOwnProperty.call(message, "gloves"))
                $root.realtime.InventoryItem.encode(message.gloves, writer.uint32(/* id 4, wireType 2 =*/34).fork(), _depth + 1).ldelim();
            if (message.legs != null && $Object.hasOwnProperty.call(message, "legs"))
                $root.realtime.InventoryItem.encode(message.legs, writer.uint32(/* id 5, wireType 2 =*/42).fork(), _depth + 1).ldelim();
            if (message.accessory != null && $Object.hasOwnProperty.call(message, "accessory"))
                $root.realtime.InventoryItem.encode(message.accessory, writer.uint32(/* id 6, wireType 2 =*/50).fork(), _depth + 1).ldelim();
            if (message.$unknowns != null && $Object.hasOwnProperty.call(message, "$unknowns"))
                for (let i = 0; i < message.$unknowns.length; ++i)
                    writer.raw(message.$unknowns[i]);
            return writer;
        };

        /**
         * Encodes the specified Loadout message, length delimited. Does not implicitly {@link realtime.Loadout.verify|verify} messages.
         * @function encodeDelimited
         * @memberof realtime.Loadout
         * @static
         * @param {realtime.Loadout.$Properties} message Loadout message or plain object to encode
         * @param {$protobuf.Writer} [writer] Writer to encode to
         * @returns {$protobuf.Writer} Writer
         */
        Loadout.encodeDelimited = function(message, writer) {
            return this.encode(message, (writer || $Writer.create()).fork()).ldelim();
        };

        /**
         * Decodes a Loadout message from the specified reader or buffer.
         * @function decode
         * @memberof realtime.Loadout
         * @static
         * @param {$protobuf.Reader|Uint8Array} reader Reader or buffer to decode from
         * @param {number} [length] Message length if known beforehand
         * @returns {realtime.Loadout & realtime.Loadout.$Shape} Loadout
         * @throws {Error} If the payload is not a reader or valid buffer
         * @throws {$protobuf.util.ProtocolError} If required fields are missing
         */
        Loadout.decode = function (reader, length, _end, _depth, _target) {
            if (!(reader instanceof $Reader))
                reader = $Reader.create(reader);
            if (_depth === $undefined)
                _depth = 0;
            if (_depth > $Reader.recursionLimit)
                throw $Error("max depth exceeded");
            let end, message, value;
            if (length === $undefined)
                end = reader.len;
            else {
                end = reader.pos + length;
                if (end > reader.len)
                    throw $RangeError("index out of range");
                length = reader.len;
                reader.len = end;
            }
            message = _target || new $root.realtime.Loadout();
            while (reader.pos < end) {
                let start = reader.pos;
                let tag = reader.tag();
                if (tag === _end) {
                    _end = $undefined;
                    break;
                }
                let wireType = tag & 7;
                switch (tag >>>= 3) {
                case 1: {
                        if (wireType !== 2)
                            break;
                        message.weapon = $root.realtime.InventoryItem.decode(reader, reader.size(), $undefined, _depth + 1, message.weapon);
                        continue;
                    }
                case 2: {
                        if (wireType !== 2)
                            break;
                        message.helmet = $root.realtime.InventoryItem.decode(reader, reader.size(), $undefined, _depth + 1, message.helmet);
                        continue;
                    }
                case 3: {
                        if (wireType !== 2)
                            break;
                        message.chest = $root.realtime.InventoryItem.decode(reader, reader.size(), $undefined, _depth + 1, message.chest);
                        continue;
                    }
                case 4: {
                        if (wireType !== 2)
                            break;
                        message.gloves = $root.realtime.InventoryItem.decode(reader, reader.size(), $undefined, _depth + 1, message.gloves);
                        continue;
                    }
                case 5: {
                        if (wireType !== 2)
                            break;
                        message.legs = $root.realtime.InventoryItem.decode(reader, reader.size(), $undefined, _depth + 1, message.legs);
                        continue;
                    }
                case 6: {
                        if (wireType !== 2)
                            break;
                        message.accessory = $root.realtime.InventoryItem.decode(reader, reader.size(), $undefined, _depth + 1, message.accessory);
                        continue;
                    }
                }
                reader.skipType(wireType, _depth, tag);
                if (!reader.discardUnknown) {
                    $util.makeProp(message, "$unknowns", false);
                    (message.$unknowns || (message.$unknowns = [])).push(reader.raw(start, reader.pos));
                }
            }
            if (length !== $undefined) {
                if (reader.pos !== end)
                    throw $RangeError("index out of range");
                reader.len = length;
            }
            if (_end !== $undefined)
                throw $Error("missing end group");
            return message;
        };

        /**
         * Decodes a Loadout message from the specified reader or buffer, length delimited.
         * @function decodeDelimited
         * @memberof realtime.Loadout
         * @static
         * @param {$protobuf.Reader|Uint8Array} reader Reader or buffer to decode from
         * @returns {realtime.Loadout & realtime.Loadout.$Shape} Loadout
         * @throws {Error} If the payload is not a reader or valid buffer
         * @throws {$protobuf.util.ProtocolError} If required fields are missing
         */
        Loadout.decodeDelimited = function(reader) {
            if (!(reader instanceof $Reader))
                reader = new $Reader(reader);
            return this.decode(reader, reader.size());
        };

        /**
         * Verifies a Loadout message.
         * @function verify
         * @memberof realtime.Loadout
         * @static
         * @param {Object.<string,*>} message Plain object to verify
         * @returns {string|null} `null` if valid, otherwise the reason why it is not
         */
        Loadout.verify = function (message, _depth) {
            if (typeof message !== "object" || message === null)
                return "object expected";
            if (_depth === $undefined)
                _depth = 0;
            if (_depth > $util.recursionLimit)
                return "max depth exceeded";
            if (message.weapon != null && $Object.hasOwnProperty.call(message, "weapon")) {
                let error = $root.realtime.InventoryItem.verify(message.weapon, _depth + 1);
                if (error)
                    return "weapon." + error;
            }
            if (message.helmet != null && $Object.hasOwnProperty.call(message, "helmet")) {
                let error = $root.realtime.InventoryItem.verify(message.helmet, _depth + 1);
                if (error)
                    return "helmet." + error;
            }
            if (message.chest != null && $Object.hasOwnProperty.call(message, "chest")) {
                let error = $root.realtime.InventoryItem.verify(message.chest, _depth + 1);
                if (error)
                    return "chest." + error;
            }
            if (message.gloves != null && $Object.hasOwnProperty.call(message, "gloves")) {
                let error = $root.realtime.InventoryItem.verify(message.gloves, _depth + 1);
                if (error)
                    return "gloves." + error;
            }
            if (message.legs != null && $Object.hasOwnProperty.call(message, "legs")) {
                let error = $root.realtime.InventoryItem.verify(message.legs, _depth + 1);
                if (error)
                    return "legs." + error;
            }
            if (message.accessory != null && $Object.hasOwnProperty.call(message, "accessory")) {
                let error = $root.realtime.InventoryItem.verify(message.accessory, _depth + 1);
                if (error)
                    return "accessory." + error;
            }
            return null;
        };

        /**
         * Creates a Loadout message from a plain object. Also converts values to their respective internal types.
         * @function fromObject
         * @memberof realtime.Loadout
         * @static
         * @param {Object.<string,*>} object Plain object
         * @returns {realtime.Loadout} Loadout
         */
        Loadout.fromObject = function (object, _depth) {
            if (object instanceof $root.realtime.Loadout)
                return object;
            if (!$util.isObject(object))
                throw $TypeError(".realtime.Loadout: object expected");
            if (_depth === $undefined)
                _depth = 0;
            if (_depth > $util.recursionLimit)
                throw $Error("max depth exceeded");
            let message = new $root.realtime.Loadout();
            if (object.weapon != null) {
                if (!$util.isObject(object.weapon))
                    throw $TypeError(".realtime.Loadout.weapon: object expected");
                message.weapon = $root.realtime.InventoryItem.fromObject(object.weapon, _depth + 1);
            }
            if (object.helmet != null) {
                if (!$util.isObject(object.helmet))
                    throw $TypeError(".realtime.Loadout.helmet: object expected");
                message.helmet = $root.realtime.InventoryItem.fromObject(object.helmet, _depth + 1);
            }
            if (object.chest != null) {
                if (!$util.isObject(object.chest))
                    throw $TypeError(".realtime.Loadout.chest: object expected");
                message.chest = $root.realtime.InventoryItem.fromObject(object.chest, _depth + 1);
            }
            if (object.gloves != null) {
                if (!$util.isObject(object.gloves))
                    throw $TypeError(".realtime.Loadout.gloves: object expected");
                message.gloves = $root.realtime.InventoryItem.fromObject(object.gloves, _depth + 1);
            }
            if (object.legs != null) {
                if (!$util.isObject(object.legs))
                    throw $TypeError(".realtime.Loadout.legs: object expected");
                message.legs = $root.realtime.InventoryItem.fromObject(object.legs, _depth + 1);
            }
            if (object.accessory != null) {
                if (!$util.isObject(object.accessory))
                    throw $TypeError(".realtime.Loadout.accessory: object expected");
                message.accessory = $root.realtime.InventoryItem.fromObject(object.accessory, _depth + 1);
            }
            return message;
        };

        /**
         * Creates a plain object from a Loadout message. Also converts values to other types if specified.
         * @function toObject
         * @memberof realtime.Loadout
         * @static
         * @param {realtime.Loadout} message Loadout
         * @param {$protobuf.IConversionOptions} [options] Conversion options
         * @returns {Object.<string,*>} Plain object
         */
        Loadout.toObject = function (message, options, _depth) {
            if (!options)
                options = {};
            if (_depth === $undefined)
                _depth = 0;
            if (_depth > $util.recursionLimit)
                throw $Error("max depth exceeded");
            let object = {};
            if (options.defaults) {
                object.weapon = null;
                object.helmet = null;
                object.chest = null;
                object.gloves = null;
                object.legs = null;
                object.accessory = null;
            }
            if (message.weapon != null && $Object.hasOwnProperty.call(message, "weapon"))
                object.weapon = $root.realtime.InventoryItem.toObject(message.weapon, options, _depth + 1);
            if (message.helmet != null && $Object.hasOwnProperty.call(message, "helmet"))
                object.helmet = $root.realtime.InventoryItem.toObject(message.helmet, options, _depth + 1);
            if (message.chest != null && $Object.hasOwnProperty.call(message, "chest"))
                object.chest = $root.realtime.InventoryItem.toObject(message.chest, options, _depth + 1);
            if (message.gloves != null && $Object.hasOwnProperty.call(message, "gloves"))
                object.gloves = $root.realtime.InventoryItem.toObject(message.gloves, options, _depth + 1);
            if (message.legs != null && $Object.hasOwnProperty.call(message, "legs"))
                object.legs = $root.realtime.InventoryItem.toObject(message.legs, options, _depth + 1);
            if (message.accessory != null && $Object.hasOwnProperty.call(message, "accessory"))
                object.accessory = $root.realtime.InventoryItem.toObject(message.accessory, options, _depth + 1);
            return object;
        };

        /**
         * Converts this Loadout to JSON.
         * @function toJSON
         * @memberof realtime.Loadout
         * @instance
         * @returns {Object.<string,*>} JSON object
         */
        Loadout.prototype.toJSON = function() {
            return Loadout.toObject(this, $protobuf.util.toJSONOptions);
        };

        /**
         * Gets the type url for Loadout
         * @function getTypeUrl
         * @memberof realtime.Loadout
         * @static
         * @param {string} [prefix] Custom type url prefix, defaults to `"type.googleapis.com"`
         * @returns {string} The type url
         */
        Loadout.getTypeUrl = function(prefix) {
            if (prefix === $undefined)
                prefix = "type.googleapis.com";
            return prefix + "/realtime.Loadout";
        };

        return Loadout;
    })();

    realtime.CombatStats = (function() {

        /**
         * Properties of a CombatStats.
         * @typedef {Object} realtime.CombatStats.$Properties
         * @property {number|Long|null} [effectiveIncrement] CombatStats effectiveIncrement
         * @property {number|Long|null} [normalDamage] CombatStats normalDamage
         * @property {number|null} [criticalChancePercent] CombatStats criticalChancePercent
         * @property {number|Long|null} [criticalDamage] CombatStats criticalDamage
         * @property {number|Long|null} [attackPower] CombatStats attackPower
         * @property {number|null} [armorPenPercent] CombatStats armorPenPercent
         * @property {number|null} [critDamageMultiplier] CombatStats critDamageMultiplier
         * @property {number|null} [allDamageAmplify] CombatStats allDamageAmplify
         * @property {number|null} [partTypeDamageSoft] CombatStats partTypeDamageSoft
         * @property {number|null} [partTypeDamageHeavy] CombatStats partTypeDamageHeavy
         * @property {number|null} [partTypeDamageWeak] CombatStats partTypeDamageWeak
         * @property {number|null} [perPartDamagePercent] CombatStats perPartDamagePercent
         * @property {number|null} [lowHpMultiplier] CombatStats lowHpMultiplier
         * @property {number|null} [lowHpThreshold] CombatStats lowHpThreshold
         * @property {number|null} [magicProcRate] CombatStats magicProcRate
         * @property {number|null} [magicDamageMultiplier] CombatStats magicDamageMultiplier
         * @property {Array.<Uint8Array>} [$unknowns] Unknown fields preserved while decoding when enabled
         */

        /**
         * Properties of a CombatStats.
         * @memberof realtime
         * @interface ICombatStats
         * @augments realtime.CombatStats.$Properties
         * @deprecated Use realtime.CombatStats.$Properties instead.
         */

        /**
         * Shape of a CombatStats.
         * @typedef {realtime.CombatStats.$Properties} realtime.CombatStats.$Shape
         */

        /**
         * Constructs a new CombatStats.
         * @memberof realtime
         * @classdesc Represents a CombatStats.
         * @constructor
         * @param {realtime.CombatStats.$Properties=} [properties] Properties to set
         * @property {Array.<Uint8Array>} [$unknowns] Unknown fields preserved while decoding when enabled
         */
        const CombatStats = function (properties) {
            if (properties)
                for (let keys = $Object.keys(properties), i = 0; i < keys.length; ++i)
                    if (properties[keys[i]] != null && keys[i] !== "__proto__")
                        this[keys[i]] = properties[keys[i]];
        };

        /**
         * CombatStats effectiveIncrement.
         * @member {number|Long} effectiveIncrement
         * @memberof realtime.CombatStats
         * @instance
         */
        CombatStats.prototype.effectiveIncrement = $util.Long ? $util.Long.fromBits(0,0,false) : 0;

        /**
         * CombatStats normalDamage.
         * @member {number|Long} normalDamage
         * @memberof realtime.CombatStats
         * @instance
         */
        CombatStats.prototype.normalDamage = $util.Long ? $util.Long.fromBits(0,0,false) : 0;

        /**
         * CombatStats criticalChancePercent.
         * @member {number} criticalChancePercent
         * @memberof realtime.CombatStats
         * @instance
         */
        CombatStats.prototype.criticalChancePercent = 0;

        /**
         * CombatStats criticalDamage.
         * @member {number|Long} criticalDamage
         * @memberof realtime.CombatStats
         * @instance
         */
        CombatStats.prototype.criticalDamage = $util.Long ? $util.Long.fromBits(0,0,false) : 0;

        /**
         * CombatStats attackPower.
         * @member {number|Long} attackPower
         * @memberof realtime.CombatStats
         * @instance
         */
        CombatStats.prototype.attackPower = $util.Long ? $util.Long.fromBits(0,0,false) : 0;

        /**
         * CombatStats armorPenPercent.
         * @member {number} armorPenPercent
         * @memberof realtime.CombatStats
         * @instance
         */
        CombatStats.prototype.armorPenPercent = 0;

        /**
         * CombatStats critDamageMultiplier.
         * @member {number} critDamageMultiplier
         * @memberof realtime.CombatStats
         * @instance
         */
        CombatStats.prototype.critDamageMultiplier = 0;

        /**
         * CombatStats allDamageAmplify.
         * @member {number} allDamageAmplify
         * @memberof realtime.CombatStats
         * @instance
         */
        CombatStats.prototype.allDamageAmplify = 0;

        /**
         * CombatStats partTypeDamageSoft.
         * @member {number} partTypeDamageSoft
         * @memberof realtime.CombatStats
         * @instance
         */
        CombatStats.prototype.partTypeDamageSoft = 0;

        /**
         * CombatStats partTypeDamageHeavy.
         * @member {number} partTypeDamageHeavy
         * @memberof realtime.CombatStats
         * @instance
         */
        CombatStats.prototype.partTypeDamageHeavy = 0;

        /**
         * CombatStats partTypeDamageWeak.
         * @member {number} partTypeDamageWeak
         * @memberof realtime.CombatStats
         * @instance
         */
        CombatStats.prototype.partTypeDamageWeak = 0;

        /**
         * CombatStats perPartDamagePercent.
         * @member {number} perPartDamagePercent
         * @memberof realtime.CombatStats
         * @instance
         */
        CombatStats.prototype.perPartDamagePercent = 0;

        /**
         * CombatStats lowHpMultiplier.
         * @member {number} lowHpMultiplier
         * @memberof realtime.CombatStats
         * @instance
         */
        CombatStats.prototype.lowHpMultiplier = 0;

        /**
         * CombatStats lowHpThreshold.
         * @member {number} lowHpThreshold
         * @memberof realtime.CombatStats
         * @instance
         */
        CombatStats.prototype.lowHpThreshold = 0;

        /**
         * CombatStats magicProcRate.
         * @member {number} magicProcRate
         * @memberof realtime.CombatStats
         * @instance
         */
        CombatStats.prototype.magicProcRate = 0;

        /**
         * CombatStats magicDamageMultiplier.
         * @member {number} magicDamageMultiplier
         * @memberof realtime.CombatStats
         * @instance
         */
        CombatStats.prototype.magicDamageMultiplier = 0;

        /**
         * Creates a new CombatStats instance using the specified properties.
         * @function create
         * @memberof realtime.CombatStats
         * @static
         * @param {realtime.CombatStats.$Properties=} [properties] Properties to set
         * @returns {realtime.CombatStats} CombatStats instance
         * @type {{
         *   (properties: realtime.CombatStats.$Shape): realtime.CombatStats & realtime.CombatStats.$Shape;
         *   (properties?: realtime.CombatStats.$Properties): realtime.CombatStats;
         * }}
         */
        CombatStats.create = function(properties) {
            return new CombatStats(properties);
        };

        /**
         * Encodes the specified CombatStats message. Does not implicitly {@link realtime.CombatStats.verify|verify} messages.
         * @function encode
         * @memberof realtime.CombatStats
         * @static
         * @param {realtime.CombatStats.$Properties} message CombatStats message or plain object to encode
         * @param {$protobuf.Writer} [writer] Writer to encode to
         * @returns {$protobuf.Writer} Writer
         */
        CombatStats.encode = function (message, writer, _depth) {
            if (!writer)
                writer = $Writer.create();
            if (_depth === $undefined)
                _depth = 0;
            if (_depth > $util.recursionLimit)
                throw $Error("max depth exceeded");
            if (message.effectiveIncrement != null && $Object.hasOwnProperty.call(message, "effectiveIncrement") && (typeof message.effectiveIncrement === "object" ? message.effectiveIncrement.low || message.effectiveIncrement.high : message.effectiveIncrement !== 0))
                writer.uint32(/* id 1, wireType 0 =*/8).int64(message.effectiveIncrement);
            if (message.normalDamage != null && $Object.hasOwnProperty.call(message, "normalDamage") && (typeof message.normalDamage === "object" ? message.normalDamage.low || message.normalDamage.high : message.normalDamage !== 0))
                writer.uint32(/* id 2, wireType 0 =*/16).int64(message.normalDamage);
            if (message.criticalChancePercent != null && $Object.hasOwnProperty.call(message, "criticalChancePercent") && !$Object.is(message.criticalChancePercent, 0))
                writer.uint32(/* id 3, wireType 1 =*/25).double(message.criticalChancePercent);
            if (message.criticalDamage != null && $Object.hasOwnProperty.call(message, "criticalDamage") && (typeof message.criticalDamage === "object" ? message.criticalDamage.low || message.criticalDamage.high : message.criticalDamage !== 0))
                writer.uint32(/* id 4, wireType 0 =*/32).int64(message.criticalDamage);
            if (message.attackPower != null && $Object.hasOwnProperty.call(message, "attackPower") && (typeof message.attackPower === "object" ? message.attackPower.low || message.attackPower.high : message.attackPower !== 0))
                writer.uint32(/* id 5, wireType 0 =*/40).int64(message.attackPower);
            if (message.armorPenPercent != null && $Object.hasOwnProperty.call(message, "armorPenPercent") && !$Object.is(message.armorPenPercent, 0))
                writer.uint32(/* id 6, wireType 1 =*/49).double(message.armorPenPercent);
            if (message.critDamageMultiplier != null && $Object.hasOwnProperty.call(message, "critDamageMultiplier") && !$Object.is(message.critDamageMultiplier, 0))
                writer.uint32(/* id 7, wireType 1 =*/57).double(message.critDamageMultiplier);
            if (message.allDamageAmplify != null && $Object.hasOwnProperty.call(message, "allDamageAmplify") && !$Object.is(message.allDamageAmplify, 0))
                writer.uint32(/* id 8, wireType 1 =*/65).double(message.allDamageAmplify);
            if (message.partTypeDamageSoft != null && $Object.hasOwnProperty.call(message, "partTypeDamageSoft") && !$Object.is(message.partTypeDamageSoft, 0))
                writer.uint32(/* id 9, wireType 1 =*/73).double(message.partTypeDamageSoft);
            if (message.partTypeDamageHeavy != null && $Object.hasOwnProperty.call(message, "partTypeDamageHeavy") && !$Object.is(message.partTypeDamageHeavy, 0))
                writer.uint32(/* id 10, wireType 1 =*/81).double(message.partTypeDamageHeavy);
            if (message.partTypeDamageWeak != null && $Object.hasOwnProperty.call(message, "partTypeDamageWeak") && !$Object.is(message.partTypeDamageWeak, 0))
                writer.uint32(/* id 11, wireType 1 =*/89).double(message.partTypeDamageWeak);
            if (message.perPartDamagePercent != null && $Object.hasOwnProperty.call(message, "perPartDamagePercent") && !$Object.is(message.perPartDamagePercent, 0))
                writer.uint32(/* id 12, wireType 1 =*/97).double(message.perPartDamagePercent);
            if (message.lowHpMultiplier != null && $Object.hasOwnProperty.call(message, "lowHpMultiplier") && !$Object.is(message.lowHpMultiplier, 0))
                writer.uint32(/* id 13, wireType 1 =*/105).double(message.lowHpMultiplier);
            if (message.lowHpThreshold != null && $Object.hasOwnProperty.call(message, "lowHpThreshold") && !$Object.is(message.lowHpThreshold, 0))
                writer.uint32(/* id 14, wireType 1 =*/113).double(message.lowHpThreshold);
            if (message.magicProcRate != null && $Object.hasOwnProperty.call(message, "magicProcRate") && !$Object.is(message.magicProcRate, 0))
                writer.uint32(/* id 15, wireType 1 =*/121).double(message.magicProcRate);
            if (message.magicDamageMultiplier != null && $Object.hasOwnProperty.call(message, "magicDamageMultiplier") && !$Object.is(message.magicDamageMultiplier, 0))
                writer.uint32(/* id 16, wireType 1 =*/129).double(message.magicDamageMultiplier);
            if (message.$unknowns != null && $Object.hasOwnProperty.call(message, "$unknowns"))
                for (let i = 0; i < message.$unknowns.length; ++i)
                    writer.raw(message.$unknowns[i]);
            return writer;
        };

        /**
         * Encodes the specified CombatStats message, length delimited. Does not implicitly {@link realtime.CombatStats.verify|verify} messages.
         * @function encodeDelimited
         * @memberof realtime.CombatStats
         * @static
         * @param {realtime.CombatStats.$Properties} message CombatStats message or plain object to encode
         * @param {$protobuf.Writer} [writer] Writer to encode to
         * @returns {$protobuf.Writer} Writer
         */
        CombatStats.encodeDelimited = function(message, writer) {
            return this.encode(message, (writer || $Writer.create()).fork()).ldelim();
        };

        /**
         * Decodes a CombatStats message from the specified reader or buffer.
         * @function decode
         * @memberof realtime.CombatStats
         * @static
         * @param {$protobuf.Reader|Uint8Array} reader Reader or buffer to decode from
         * @param {number} [length] Message length if known beforehand
         * @returns {realtime.CombatStats & realtime.CombatStats.$Shape} CombatStats
         * @throws {Error} If the payload is not a reader or valid buffer
         * @throws {$protobuf.util.ProtocolError} If required fields are missing
         */
        CombatStats.decode = function (reader, length, _end, _depth, _target) {
            if (!(reader instanceof $Reader))
                reader = $Reader.create(reader);
            if (_depth === $undefined)
                _depth = 0;
            if (_depth > $Reader.recursionLimit)
                throw $Error("max depth exceeded");
            let end, message, value;
            if (length === $undefined)
                end = reader.len;
            else {
                end = reader.pos + length;
                if (end > reader.len)
                    throw $RangeError("index out of range");
                length = reader.len;
                reader.len = end;
            }
            message = _target || new $root.realtime.CombatStats();
            while (reader.pos < end) {
                let start = reader.pos;
                let tag = reader.tag();
                if (tag === _end) {
                    _end = $undefined;
                    break;
                }
                let wireType = tag & 7;
                switch (tag >>>= 3) {
                case 1: {
                        if (wireType !== 0)
                            break;
                        if (typeof (value = reader.int64()) === "object" ? value.low || value.high : value !== 0)
                            message.effectiveIncrement = value;
                        else
                            delete message.effectiveIncrement;
                        continue;
                    }
                case 2: {
                        if (wireType !== 0)
                            break;
                        if (typeof (value = reader.int64()) === "object" ? value.low || value.high : value !== 0)
                            message.normalDamage = value;
                        else
                            delete message.normalDamage;
                        continue;
                    }
                case 3: {
                        if (wireType !== 1)
                            break;
                        if (!$Object.is(value = reader.double(), 0))
                            message.criticalChancePercent = value;
                        else
                            delete message.criticalChancePercent;
                        continue;
                    }
                case 4: {
                        if (wireType !== 0)
                            break;
                        if (typeof (value = reader.int64()) === "object" ? value.low || value.high : value !== 0)
                            message.criticalDamage = value;
                        else
                            delete message.criticalDamage;
                        continue;
                    }
                case 5: {
                        if (wireType !== 0)
                            break;
                        if (typeof (value = reader.int64()) === "object" ? value.low || value.high : value !== 0)
                            message.attackPower = value;
                        else
                            delete message.attackPower;
                        continue;
                    }
                case 6: {
                        if (wireType !== 1)
                            break;
                        if (!$Object.is(value = reader.double(), 0))
                            message.armorPenPercent = value;
                        else
                            delete message.armorPenPercent;
                        continue;
                    }
                case 7: {
                        if (wireType !== 1)
                            break;
                        if (!$Object.is(value = reader.double(), 0))
                            message.critDamageMultiplier = value;
                        else
                            delete message.critDamageMultiplier;
                        continue;
                    }
                case 8: {
                        if (wireType !== 1)
                            break;
                        if (!$Object.is(value = reader.double(), 0))
                            message.allDamageAmplify = value;
                        else
                            delete message.allDamageAmplify;
                        continue;
                    }
                case 9: {
                        if (wireType !== 1)
                            break;
                        if (!$Object.is(value = reader.double(), 0))
                            message.partTypeDamageSoft = value;
                        else
                            delete message.partTypeDamageSoft;
                        continue;
                    }
                case 10: {
                        if (wireType !== 1)
                            break;
                        if (!$Object.is(value = reader.double(), 0))
                            message.partTypeDamageHeavy = value;
                        else
                            delete message.partTypeDamageHeavy;
                        continue;
                    }
                case 11: {
                        if (wireType !== 1)
                            break;
                        if (!$Object.is(value = reader.double(), 0))
                            message.partTypeDamageWeak = value;
                        else
                            delete message.partTypeDamageWeak;
                        continue;
                    }
                case 12: {
                        if (wireType !== 1)
                            break;
                        if (!$Object.is(value = reader.double(), 0))
                            message.perPartDamagePercent = value;
                        else
                            delete message.perPartDamagePercent;
                        continue;
                    }
                case 13: {
                        if (wireType !== 1)
                            break;
                        if (!$Object.is(value = reader.double(), 0))
                            message.lowHpMultiplier = value;
                        else
                            delete message.lowHpMultiplier;
                        continue;
                    }
                case 14: {
                        if (wireType !== 1)
                            break;
                        if (!$Object.is(value = reader.double(), 0))
                            message.lowHpThreshold = value;
                        else
                            delete message.lowHpThreshold;
                        continue;
                    }
                case 15: {
                        if (wireType !== 1)
                            break;
                        if (!$Object.is(value = reader.double(), 0))
                            message.magicProcRate = value;
                        else
                            delete message.magicProcRate;
                        continue;
                    }
                case 16: {
                        if (wireType !== 1)
                            break;
                        if (!$Object.is(value = reader.double(), 0))
                            message.magicDamageMultiplier = value;
                        else
                            delete message.magicDamageMultiplier;
                        continue;
                    }
                }
                reader.skipType(wireType, _depth, tag);
                if (!reader.discardUnknown) {
                    $util.makeProp(message, "$unknowns", false);
                    (message.$unknowns || (message.$unknowns = [])).push(reader.raw(start, reader.pos));
                }
            }
            if (length !== $undefined) {
                if (reader.pos !== end)
                    throw $RangeError("index out of range");
                reader.len = length;
            }
            if (_end !== $undefined)
                throw $Error("missing end group");
            return message;
        };

        /**
         * Decodes a CombatStats message from the specified reader or buffer, length delimited.
         * @function decodeDelimited
         * @memberof realtime.CombatStats
         * @static
         * @param {$protobuf.Reader|Uint8Array} reader Reader or buffer to decode from
         * @returns {realtime.CombatStats & realtime.CombatStats.$Shape} CombatStats
         * @throws {Error} If the payload is not a reader or valid buffer
         * @throws {$protobuf.util.ProtocolError} If required fields are missing
         */
        CombatStats.decodeDelimited = function(reader) {
            if (!(reader instanceof $Reader))
                reader = new $Reader(reader);
            return this.decode(reader, reader.size());
        };

        /**
         * Verifies a CombatStats message.
         * @function verify
         * @memberof realtime.CombatStats
         * @static
         * @param {Object.<string,*>} message Plain object to verify
         * @returns {string|null} `null` if valid, otherwise the reason why it is not
         */
        CombatStats.verify = function (message, _depth) {
            if (typeof message !== "object" || message === null)
                return "object expected";
            if (_depth === $undefined)
                _depth = 0;
            if (_depth > $util.recursionLimit)
                return "max depth exceeded";
            if (message.effectiveIncrement != null && $Object.hasOwnProperty.call(message, "effectiveIncrement"))
                if (!$util.isInteger(message.effectiveIncrement) && !(message.effectiveIncrement && $util.isInteger(message.effectiveIncrement.low) && $util.isInteger(message.effectiveIncrement.high)))
                    return "effectiveIncrement: integer|Long expected";
            if (message.normalDamage != null && $Object.hasOwnProperty.call(message, "normalDamage"))
                if (!$util.isInteger(message.normalDamage) && !(message.normalDamage && $util.isInteger(message.normalDamage.low) && $util.isInteger(message.normalDamage.high)))
                    return "normalDamage: integer|Long expected";
            if (message.criticalChancePercent != null && $Object.hasOwnProperty.call(message, "criticalChancePercent"))
                if (typeof message.criticalChancePercent !== "number")
                    return "criticalChancePercent: number expected";
            if (message.criticalDamage != null && $Object.hasOwnProperty.call(message, "criticalDamage"))
                if (!$util.isInteger(message.criticalDamage) && !(message.criticalDamage && $util.isInteger(message.criticalDamage.low) && $util.isInteger(message.criticalDamage.high)))
                    return "criticalDamage: integer|Long expected";
            if (message.attackPower != null && $Object.hasOwnProperty.call(message, "attackPower"))
                if (!$util.isInteger(message.attackPower) && !(message.attackPower && $util.isInteger(message.attackPower.low) && $util.isInteger(message.attackPower.high)))
                    return "attackPower: integer|Long expected";
            if (message.armorPenPercent != null && $Object.hasOwnProperty.call(message, "armorPenPercent"))
                if (typeof message.armorPenPercent !== "number")
                    return "armorPenPercent: number expected";
            if (message.critDamageMultiplier != null && $Object.hasOwnProperty.call(message, "critDamageMultiplier"))
                if (typeof message.critDamageMultiplier !== "number")
                    return "critDamageMultiplier: number expected";
            if (message.allDamageAmplify != null && $Object.hasOwnProperty.call(message, "allDamageAmplify"))
                if (typeof message.allDamageAmplify !== "number")
                    return "allDamageAmplify: number expected";
            if (message.partTypeDamageSoft != null && $Object.hasOwnProperty.call(message, "partTypeDamageSoft"))
                if (typeof message.partTypeDamageSoft !== "number")
                    return "partTypeDamageSoft: number expected";
            if (message.partTypeDamageHeavy != null && $Object.hasOwnProperty.call(message, "partTypeDamageHeavy"))
                if (typeof message.partTypeDamageHeavy !== "number")
                    return "partTypeDamageHeavy: number expected";
            if (message.partTypeDamageWeak != null && $Object.hasOwnProperty.call(message, "partTypeDamageWeak"))
                if (typeof message.partTypeDamageWeak !== "number")
                    return "partTypeDamageWeak: number expected";
            if (message.perPartDamagePercent != null && $Object.hasOwnProperty.call(message, "perPartDamagePercent"))
                if (typeof message.perPartDamagePercent !== "number")
                    return "perPartDamagePercent: number expected";
            if (message.lowHpMultiplier != null && $Object.hasOwnProperty.call(message, "lowHpMultiplier"))
                if (typeof message.lowHpMultiplier !== "number")
                    return "lowHpMultiplier: number expected";
            if (message.lowHpThreshold != null && $Object.hasOwnProperty.call(message, "lowHpThreshold"))
                if (typeof message.lowHpThreshold !== "number")
                    return "lowHpThreshold: number expected";
            if (message.magicProcRate != null && $Object.hasOwnProperty.call(message, "magicProcRate"))
                if (typeof message.magicProcRate !== "number")
                    return "magicProcRate: number expected";
            if (message.magicDamageMultiplier != null && $Object.hasOwnProperty.call(message, "magicDamageMultiplier"))
                if (typeof message.magicDamageMultiplier !== "number")
                    return "magicDamageMultiplier: number expected";
            return null;
        };

        /**
         * Creates a CombatStats message from a plain object. Also converts values to their respective internal types.
         * @function fromObject
         * @memberof realtime.CombatStats
         * @static
         * @param {Object.<string,*>} object Plain object
         * @returns {realtime.CombatStats} CombatStats
         */
        CombatStats.fromObject = function (object, _depth) {
            if (object instanceof $root.realtime.CombatStats)
                return object;
            if (!$util.isObject(object))
                throw $TypeError(".realtime.CombatStats: object expected");
            if (_depth === $undefined)
                _depth = 0;
            if (_depth > $util.recursionLimit)
                throw $Error("max depth exceeded");
            let message = new $root.realtime.CombatStats();
            if (object.effectiveIncrement != null)
                if (typeof object.effectiveIncrement === "object" ? object.effectiveIncrement.low || object.effectiveIncrement.high : $Number(object.effectiveIncrement) !== 0)
                    if ($util.Long)
                        message.effectiveIncrement = $util.Long.fromValue(object.effectiveIncrement, false);
                    else if (typeof object.effectiveIncrement === "string")
                        message.effectiveIncrement = $parseInt(object.effectiveIncrement, 10);
                    else if (typeof object.effectiveIncrement === "number")
                        message.effectiveIncrement = object.effectiveIncrement;
                    else if (typeof object.effectiveIncrement === "object")
                        message.effectiveIncrement = new $util.LongBits(object.effectiveIncrement.low >>> 0, object.effectiveIncrement.high >>> 0).toNumber();
            if (object.normalDamage != null)
                if (typeof object.normalDamage === "object" ? object.normalDamage.low || object.normalDamage.high : $Number(object.normalDamage) !== 0)
                    if ($util.Long)
                        message.normalDamage = $util.Long.fromValue(object.normalDamage, false);
                    else if (typeof object.normalDamage === "string")
                        message.normalDamage = $parseInt(object.normalDamage, 10);
                    else if (typeof object.normalDamage === "number")
                        message.normalDamage = object.normalDamage;
                    else if (typeof object.normalDamage === "object")
                        message.normalDamage = new $util.LongBits(object.normalDamage.low >>> 0, object.normalDamage.high >>> 0).toNumber();
            if (object.criticalChancePercent != null)
                if (!$Object.is($Number(object.criticalChancePercent), 0))
                    message.criticalChancePercent = $Number(object.criticalChancePercent);
            if (object.criticalDamage != null)
                if (typeof object.criticalDamage === "object" ? object.criticalDamage.low || object.criticalDamage.high : $Number(object.criticalDamage) !== 0)
                    if ($util.Long)
                        message.criticalDamage = $util.Long.fromValue(object.criticalDamage, false);
                    else if (typeof object.criticalDamage === "string")
                        message.criticalDamage = $parseInt(object.criticalDamage, 10);
                    else if (typeof object.criticalDamage === "number")
                        message.criticalDamage = object.criticalDamage;
                    else if (typeof object.criticalDamage === "object")
                        message.criticalDamage = new $util.LongBits(object.criticalDamage.low >>> 0, object.criticalDamage.high >>> 0).toNumber();
            if (object.attackPower != null)
                if (typeof object.attackPower === "object" ? object.attackPower.low || object.attackPower.high : $Number(object.attackPower) !== 0)
                    if ($util.Long)
                        message.attackPower = $util.Long.fromValue(object.attackPower, false);
                    else if (typeof object.attackPower === "string")
                        message.attackPower = $parseInt(object.attackPower, 10);
                    else if (typeof object.attackPower === "number")
                        message.attackPower = object.attackPower;
                    else if (typeof object.attackPower === "object")
                        message.attackPower = new $util.LongBits(object.attackPower.low >>> 0, object.attackPower.high >>> 0).toNumber();
            if (object.armorPenPercent != null)
                if (!$Object.is($Number(object.armorPenPercent), 0))
                    message.armorPenPercent = $Number(object.armorPenPercent);
            if (object.critDamageMultiplier != null)
                if (!$Object.is($Number(object.critDamageMultiplier), 0))
                    message.critDamageMultiplier = $Number(object.critDamageMultiplier);
            if (object.allDamageAmplify != null)
                if (!$Object.is($Number(object.allDamageAmplify), 0))
                    message.allDamageAmplify = $Number(object.allDamageAmplify);
            if (object.partTypeDamageSoft != null)
                if (!$Object.is($Number(object.partTypeDamageSoft), 0))
                    message.partTypeDamageSoft = $Number(object.partTypeDamageSoft);
            if (object.partTypeDamageHeavy != null)
                if (!$Object.is($Number(object.partTypeDamageHeavy), 0))
                    message.partTypeDamageHeavy = $Number(object.partTypeDamageHeavy);
            if (object.partTypeDamageWeak != null)
                if (!$Object.is($Number(object.partTypeDamageWeak), 0))
                    message.partTypeDamageWeak = $Number(object.partTypeDamageWeak);
            if (object.perPartDamagePercent != null)
                if (!$Object.is($Number(object.perPartDamagePercent), 0))
                    message.perPartDamagePercent = $Number(object.perPartDamagePercent);
            if (object.lowHpMultiplier != null)
                if (!$Object.is($Number(object.lowHpMultiplier), 0))
                    message.lowHpMultiplier = $Number(object.lowHpMultiplier);
            if (object.lowHpThreshold != null)
                if (!$Object.is($Number(object.lowHpThreshold), 0))
                    message.lowHpThreshold = $Number(object.lowHpThreshold);
            if (object.magicProcRate != null)
                if (!$Object.is($Number(object.magicProcRate), 0))
                    message.magicProcRate = $Number(object.magicProcRate);
            if (object.magicDamageMultiplier != null)
                if (!$Object.is($Number(object.magicDamageMultiplier), 0))
                    message.magicDamageMultiplier = $Number(object.magicDamageMultiplier);
            return message;
        };

        /**
         * Creates a plain object from a CombatStats message. Also converts values to other types if specified.
         * @function toObject
         * @memberof realtime.CombatStats
         * @static
         * @param {realtime.CombatStats} message CombatStats
         * @param {$protobuf.IConversionOptions} [options] Conversion options
         * @returns {Object.<string,*>} Plain object
         */
        CombatStats.toObject = function (message, options, _depth) {
            if (!options)
                options = {};
            if (_depth === $undefined)
                _depth = 0;
            if (_depth > $util.recursionLimit)
                throw $Error("max depth exceeded");
            let object = {};
            if (options.defaults) {
                if ($util.Long) {
                    let long = new $util.Long(0, 0, false);
                    object.effectiveIncrement = options.longs === $String ? long.toString() : options.longs === $Number ? long.toNumber() : typeof $BigInt !== "undefined" && options.longs === $BigInt ? long.toBigInt() : long;
                } else
                    object.effectiveIncrement = options.longs === $String ? "0" : typeof $BigInt !== "undefined" && options.longs === $BigInt ? $BigInt("0") : 0;
                if ($util.Long) {
                    let long = new $util.Long(0, 0, false);
                    object.normalDamage = options.longs === $String ? long.toString() : options.longs === $Number ? long.toNumber() : typeof $BigInt !== "undefined" && options.longs === $BigInt ? long.toBigInt() : long;
                } else
                    object.normalDamage = options.longs === $String ? "0" : typeof $BigInt !== "undefined" && options.longs === $BigInt ? $BigInt("0") : 0;
                object.criticalChancePercent = 0;
                if ($util.Long) {
                    let long = new $util.Long(0, 0, false);
                    object.criticalDamage = options.longs === $String ? long.toString() : options.longs === $Number ? long.toNumber() : typeof $BigInt !== "undefined" && options.longs === $BigInt ? long.toBigInt() : long;
                } else
                    object.criticalDamage = options.longs === $String ? "0" : typeof $BigInt !== "undefined" && options.longs === $BigInt ? $BigInt("0") : 0;
                if ($util.Long) {
                    let long = new $util.Long(0, 0, false);
                    object.attackPower = options.longs === $String ? long.toString() : options.longs === $Number ? long.toNumber() : typeof $BigInt !== "undefined" && options.longs === $BigInt ? long.toBigInt() : long;
                } else
                    object.attackPower = options.longs === $String ? "0" : typeof $BigInt !== "undefined" && options.longs === $BigInt ? $BigInt("0") : 0;
                object.armorPenPercent = 0;
                object.critDamageMultiplier = 0;
                object.allDamageAmplify = 0;
                object.partTypeDamageSoft = 0;
                object.partTypeDamageHeavy = 0;
                object.partTypeDamageWeak = 0;
                object.perPartDamagePercent = 0;
                object.lowHpMultiplier = 0;
                object.lowHpThreshold = 0;
                object.magicProcRate = 0;
                object.magicDamageMultiplier = 0;
            }
            if (message.effectiveIncrement != null && $Object.hasOwnProperty.call(message, "effectiveIncrement"))
                if (typeof $BigInt !== "undefined" && options.longs === $BigInt)
                    object.effectiveIncrement = typeof message.effectiveIncrement === "number" ? $BigInt(message.effectiveIncrement) : $util.Long.fromBits(message.effectiveIncrement.low >>> 0, message.effectiveIncrement.high >>> 0, false).toBigInt();
                else if (typeof message.effectiveIncrement === "number")
                    object.effectiveIncrement = options.longs === $String ? $String(message.effectiveIncrement) : message.effectiveIncrement;
                else
                    object.effectiveIncrement = options.longs === $String ? $util.Long.prototype.toString.call(message.effectiveIncrement) : options.longs === $Number ? new $util.LongBits(message.effectiveIncrement.low >>> 0, message.effectiveIncrement.high >>> 0).toNumber() : message.effectiveIncrement;
            if (message.normalDamage != null && $Object.hasOwnProperty.call(message, "normalDamage"))
                if (typeof $BigInt !== "undefined" && options.longs === $BigInt)
                    object.normalDamage = typeof message.normalDamage === "number" ? $BigInt(message.normalDamage) : $util.Long.fromBits(message.normalDamage.low >>> 0, message.normalDamage.high >>> 0, false).toBigInt();
                else if (typeof message.normalDamage === "number")
                    object.normalDamage = options.longs === $String ? $String(message.normalDamage) : message.normalDamage;
                else
                    object.normalDamage = options.longs === $String ? $util.Long.prototype.toString.call(message.normalDamage) : options.longs === $Number ? new $util.LongBits(message.normalDamage.low >>> 0, message.normalDamage.high >>> 0).toNumber() : message.normalDamage;
            if (message.criticalChancePercent != null && $Object.hasOwnProperty.call(message, "criticalChancePercent"))
                object.criticalChancePercent = options.json && !$isFinite(message.criticalChancePercent) ? $String(message.criticalChancePercent) : message.criticalChancePercent;
            if (message.criticalDamage != null && $Object.hasOwnProperty.call(message, "criticalDamage"))
                if (typeof $BigInt !== "undefined" && options.longs === $BigInt)
                    object.criticalDamage = typeof message.criticalDamage === "number" ? $BigInt(message.criticalDamage) : $util.Long.fromBits(message.criticalDamage.low >>> 0, message.criticalDamage.high >>> 0, false).toBigInt();
                else if (typeof message.criticalDamage === "number")
                    object.criticalDamage = options.longs === $String ? $String(message.criticalDamage) : message.criticalDamage;
                else
                    object.criticalDamage = options.longs === $String ? $util.Long.prototype.toString.call(message.criticalDamage) : options.longs === $Number ? new $util.LongBits(message.criticalDamage.low >>> 0, message.criticalDamage.high >>> 0).toNumber() : message.criticalDamage;
            if (message.attackPower != null && $Object.hasOwnProperty.call(message, "attackPower"))
                if (typeof $BigInt !== "undefined" && options.longs === $BigInt)
                    object.attackPower = typeof message.attackPower === "number" ? $BigInt(message.attackPower) : $util.Long.fromBits(message.attackPower.low >>> 0, message.attackPower.high >>> 0, false).toBigInt();
                else if (typeof message.attackPower === "number")
                    object.attackPower = options.longs === $String ? $String(message.attackPower) : message.attackPower;
                else
                    object.attackPower = options.longs === $String ? $util.Long.prototype.toString.call(message.attackPower) : options.longs === $Number ? new $util.LongBits(message.attackPower.low >>> 0, message.attackPower.high >>> 0).toNumber() : message.attackPower;
            if (message.armorPenPercent != null && $Object.hasOwnProperty.call(message, "armorPenPercent"))
                object.armorPenPercent = options.json && !$isFinite(message.armorPenPercent) ? $String(message.armorPenPercent) : message.armorPenPercent;
            if (message.critDamageMultiplier != null && $Object.hasOwnProperty.call(message, "critDamageMultiplier"))
                object.critDamageMultiplier = options.json && !$isFinite(message.critDamageMultiplier) ? $String(message.critDamageMultiplier) : message.critDamageMultiplier;
            if (message.allDamageAmplify != null && $Object.hasOwnProperty.call(message, "allDamageAmplify"))
                object.allDamageAmplify = options.json && !$isFinite(message.allDamageAmplify) ? $String(message.allDamageAmplify) : message.allDamageAmplify;
            if (message.partTypeDamageSoft != null && $Object.hasOwnProperty.call(message, "partTypeDamageSoft"))
                object.partTypeDamageSoft = options.json && !$isFinite(message.partTypeDamageSoft) ? $String(message.partTypeDamageSoft) : message.partTypeDamageSoft;
            if (message.partTypeDamageHeavy != null && $Object.hasOwnProperty.call(message, "partTypeDamageHeavy"))
                object.partTypeDamageHeavy = options.json && !$isFinite(message.partTypeDamageHeavy) ? $String(message.partTypeDamageHeavy) : message.partTypeDamageHeavy;
            if (message.partTypeDamageWeak != null && $Object.hasOwnProperty.call(message, "partTypeDamageWeak"))
                object.partTypeDamageWeak = options.json && !$isFinite(message.partTypeDamageWeak) ? $String(message.partTypeDamageWeak) : message.partTypeDamageWeak;
            if (message.perPartDamagePercent != null && $Object.hasOwnProperty.call(message, "perPartDamagePercent"))
                object.perPartDamagePercent = options.json && !$isFinite(message.perPartDamagePercent) ? $String(message.perPartDamagePercent) : message.perPartDamagePercent;
            if (message.lowHpMultiplier != null && $Object.hasOwnProperty.call(message, "lowHpMultiplier"))
                object.lowHpMultiplier = options.json && !$isFinite(message.lowHpMultiplier) ? $String(message.lowHpMultiplier) : message.lowHpMultiplier;
            if (message.lowHpThreshold != null && $Object.hasOwnProperty.call(message, "lowHpThreshold"))
                object.lowHpThreshold = options.json && !$isFinite(message.lowHpThreshold) ? $String(message.lowHpThreshold) : message.lowHpThreshold;
            if (message.magicProcRate != null && $Object.hasOwnProperty.call(message, "magicProcRate"))
                object.magicProcRate = options.json && !$isFinite(message.magicProcRate) ? $String(message.magicProcRate) : message.magicProcRate;
            if (message.magicDamageMultiplier != null && $Object.hasOwnProperty.call(message, "magicDamageMultiplier"))
                object.magicDamageMultiplier = options.json && !$isFinite(message.magicDamageMultiplier) ? $String(message.magicDamageMultiplier) : message.magicDamageMultiplier;
            return object;
        };

        /**
         * Converts this CombatStats to JSON.
         * @function toJSON
         * @memberof realtime.CombatStats
         * @instance
         * @returns {Object.<string,*>} JSON object
         */
        CombatStats.prototype.toJSON = function() {
            return CombatStats.toObject(this, $protobuf.util.toJSONOptions);
        };

        /**
         * Gets the type url for CombatStats
         * @function getTypeUrl
         * @memberof realtime.CombatStats
         * @static
         * @param {string} [prefix] Custom type url prefix, defaults to `"type.googleapis.com"`
         * @returns {string} The type url
         */
        CombatStats.getTypeUrl = function(prefix) {
            if (prefix === $undefined)
                prefix = "type.googleapis.com";
            return prefix + "/realtime.CombatStats";
        };

        return CombatStats;
    })();

    realtime.Reward = (function() {

        /**
         * Properties of a Reward.
         * @typedef {Object} realtime.Reward.$Properties
         * @property {string|null} [bossId] Reward bossId
         * @property {string|null} [bossName] Reward bossName
         * @property {string|null} [itemId] Reward itemId
         * @property {string|null} [itemName] Reward itemName
         * @property {number|Long|null} [grantedAt] Reward grantedAt
         * @property {string|null} [imagePath] Reward imagePath
         * @property {string|null} [imageAlt] Reward imageAlt
         * @property {Array.<Uint8Array>} [$unknowns] Unknown fields preserved while decoding when enabled
         */

        /**
         * Properties of a Reward.
         * @memberof realtime
         * @interface IReward
         * @augments realtime.Reward.$Properties
         * @deprecated Use realtime.Reward.$Properties instead.
         */

        /**
         * Shape of a Reward.
         * @typedef {realtime.Reward.$Properties} realtime.Reward.$Shape
         */

        /**
         * Constructs a new Reward.
         * @memberof realtime
         * @classdesc Represents a Reward.
         * @constructor
         * @param {realtime.Reward.$Properties=} [properties] Properties to set
         * @property {Array.<Uint8Array>} [$unknowns] Unknown fields preserved while decoding when enabled
         */
        const Reward = function (properties) {
            if (properties)
                for (let keys = $Object.keys(properties), i = 0; i < keys.length; ++i)
                    if (properties[keys[i]] != null && keys[i] !== "__proto__")
                        this[keys[i]] = properties[keys[i]];
        };

        /**
         * Reward bossId.
         * @member {string} bossId
         * @memberof realtime.Reward
         * @instance
         */
        Reward.prototype.bossId = "";

        /**
         * Reward bossName.
         * @member {string} bossName
         * @memberof realtime.Reward
         * @instance
         */
        Reward.prototype.bossName = "";

        /**
         * Reward itemId.
         * @member {string} itemId
         * @memberof realtime.Reward
         * @instance
         */
        Reward.prototype.itemId = "";

        /**
         * Reward itemName.
         * @member {string} itemName
         * @memberof realtime.Reward
         * @instance
         */
        Reward.prototype.itemName = "";

        /**
         * Reward grantedAt.
         * @member {number|Long} grantedAt
         * @memberof realtime.Reward
         * @instance
         */
        Reward.prototype.grantedAt = $util.Long ? $util.Long.fromBits(0,0,false) : 0;

        /**
         * Reward imagePath.
         * @member {string} imagePath
         * @memberof realtime.Reward
         * @instance
         */
        Reward.prototype.imagePath = "";

        /**
         * Reward imageAlt.
         * @member {string} imageAlt
         * @memberof realtime.Reward
         * @instance
         */
        Reward.prototype.imageAlt = "";

        /**
         * Creates a new Reward instance using the specified properties.
         * @function create
         * @memberof realtime.Reward
         * @static
         * @param {realtime.Reward.$Properties=} [properties] Properties to set
         * @returns {realtime.Reward} Reward instance
         * @type {{
         *   (properties: realtime.Reward.$Shape): realtime.Reward & realtime.Reward.$Shape;
         *   (properties?: realtime.Reward.$Properties): realtime.Reward;
         * }}
         */
        Reward.create = function(properties) {
            return new Reward(properties);
        };

        /**
         * Encodes the specified Reward message. Does not implicitly {@link realtime.Reward.verify|verify} messages.
         * @function encode
         * @memberof realtime.Reward
         * @static
         * @param {realtime.Reward.$Properties} message Reward message or plain object to encode
         * @param {$protobuf.Writer} [writer] Writer to encode to
         * @returns {$protobuf.Writer} Writer
         */
        Reward.encode = function (message, writer, _depth) {
            if (!writer)
                writer = $Writer.create();
            if (_depth === $undefined)
                _depth = 0;
            if (_depth > $util.recursionLimit)
                throw $Error("max depth exceeded");
            if (message.bossId != null && $Object.hasOwnProperty.call(message, "bossId") && message.bossId !== "")
                writer.uint32(/* id 1, wireType 2 =*/10).string(message.bossId);
            if (message.bossName != null && $Object.hasOwnProperty.call(message, "bossName") && message.bossName !== "")
                writer.uint32(/* id 2, wireType 2 =*/18).string(message.bossName);
            if (message.itemId != null && $Object.hasOwnProperty.call(message, "itemId") && message.itemId !== "")
                writer.uint32(/* id 3, wireType 2 =*/26).string(message.itemId);
            if (message.itemName != null && $Object.hasOwnProperty.call(message, "itemName") && message.itemName !== "")
                writer.uint32(/* id 4, wireType 2 =*/34).string(message.itemName);
            if (message.grantedAt != null && $Object.hasOwnProperty.call(message, "grantedAt") && (typeof message.grantedAt === "object" ? message.grantedAt.low || message.grantedAt.high : message.grantedAt !== 0))
                writer.uint32(/* id 5, wireType 0 =*/40).int64(message.grantedAt);
            if (message.imagePath != null && $Object.hasOwnProperty.call(message, "imagePath") && message.imagePath !== "")
                writer.uint32(/* id 6, wireType 2 =*/50).string(message.imagePath);
            if (message.imageAlt != null && $Object.hasOwnProperty.call(message, "imageAlt") && message.imageAlt !== "")
                writer.uint32(/* id 7, wireType 2 =*/58).string(message.imageAlt);
            if (message.$unknowns != null && $Object.hasOwnProperty.call(message, "$unknowns"))
                for (let i = 0; i < message.$unknowns.length; ++i)
                    writer.raw(message.$unknowns[i]);
            return writer;
        };

        /**
         * Encodes the specified Reward message, length delimited. Does not implicitly {@link realtime.Reward.verify|verify} messages.
         * @function encodeDelimited
         * @memberof realtime.Reward
         * @static
         * @param {realtime.Reward.$Properties} message Reward message or plain object to encode
         * @param {$protobuf.Writer} [writer] Writer to encode to
         * @returns {$protobuf.Writer} Writer
         */
        Reward.encodeDelimited = function(message, writer) {
            return this.encode(message, (writer || $Writer.create()).fork()).ldelim();
        };

        /**
         * Decodes a Reward message from the specified reader or buffer.
         * @function decode
         * @memberof realtime.Reward
         * @static
         * @param {$protobuf.Reader|Uint8Array} reader Reader or buffer to decode from
         * @param {number} [length] Message length if known beforehand
         * @returns {realtime.Reward & realtime.Reward.$Shape} Reward
         * @throws {Error} If the payload is not a reader or valid buffer
         * @throws {$protobuf.util.ProtocolError} If required fields are missing
         */
        Reward.decode = function (reader, length, _end, _depth, _target) {
            if (!(reader instanceof $Reader))
                reader = $Reader.create(reader);
            if (_depth === $undefined)
                _depth = 0;
            if (_depth > $Reader.recursionLimit)
                throw $Error("max depth exceeded");
            let end, message, value;
            if (length === $undefined)
                end = reader.len;
            else {
                end = reader.pos + length;
                if (end > reader.len)
                    throw $RangeError("index out of range");
                length = reader.len;
                reader.len = end;
            }
            message = _target || new $root.realtime.Reward();
            while (reader.pos < end) {
                let start = reader.pos;
                let tag = reader.tag();
                if (tag === _end) {
                    _end = $undefined;
                    break;
                }
                let wireType = tag & 7;
                switch (tag >>>= 3) {
                case 1: {
                        if (wireType !== 2)
                            break;
                        if ((value = reader.stringVerify()).length)
                            message.bossId = value;
                        else
                            delete message.bossId;
                        continue;
                    }
                case 2: {
                        if (wireType !== 2)
                            break;
                        if ((value = reader.stringVerify()).length)
                            message.bossName = value;
                        else
                            delete message.bossName;
                        continue;
                    }
                case 3: {
                        if (wireType !== 2)
                            break;
                        if ((value = reader.stringVerify()).length)
                            message.itemId = value;
                        else
                            delete message.itemId;
                        continue;
                    }
                case 4: {
                        if (wireType !== 2)
                            break;
                        if ((value = reader.stringVerify()).length)
                            message.itemName = value;
                        else
                            delete message.itemName;
                        continue;
                    }
                case 5: {
                        if (wireType !== 0)
                            break;
                        if (typeof (value = reader.int64()) === "object" ? value.low || value.high : value !== 0)
                            message.grantedAt = value;
                        else
                            delete message.grantedAt;
                        continue;
                    }
                case 6: {
                        if (wireType !== 2)
                            break;
                        if ((value = reader.stringVerify()).length)
                            message.imagePath = value;
                        else
                            delete message.imagePath;
                        continue;
                    }
                case 7: {
                        if (wireType !== 2)
                            break;
                        if ((value = reader.stringVerify()).length)
                            message.imageAlt = value;
                        else
                            delete message.imageAlt;
                        continue;
                    }
                }
                reader.skipType(wireType, _depth, tag);
                if (!reader.discardUnknown) {
                    $util.makeProp(message, "$unknowns", false);
                    (message.$unknowns || (message.$unknowns = [])).push(reader.raw(start, reader.pos));
                }
            }
            if (length !== $undefined) {
                if (reader.pos !== end)
                    throw $RangeError("index out of range");
                reader.len = length;
            }
            if (_end !== $undefined)
                throw $Error("missing end group");
            return message;
        };

        /**
         * Decodes a Reward message from the specified reader or buffer, length delimited.
         * @function decodeDelimited
         * @memberof realtime.Reward
         * @static
         * @param {$protobuf.Reader|Uint8Array} reader Reader or buffer to decode from
         * @returns {realtime.Reward & realtime.Reward.$Shape} Reward
         * @throws {Error} If the payload is not a reader or valid buffer
         * @throws {$protobuf.util.ProtocolError} If required fields are missing
         */
        Reward.decodeDelimited = function(reader) {
            if (!(reader instanceof $Reader))
                reader = new $Reader(reader);
            return this.decode(reader, reader.size());
        };

        /**
         * Verifies a Reward message.
         * @function verify
         * @memberof realtime.Reward
         * @static
         * @param {Object.<string,*>} message Plain object to verify
         * @returns {string|null} `null` if valid, otherwise the reason why it is not
         */
        Reward.verify = function (message, _depth) {
            if (typeof message !== "object" || message === null)
                return "object expected";
            if (_depth === $undefined)
                _depth = 0;
            if (_depth > $util.recursionLimit)
                return "max depth exceeded";
            if (message.bossId != null && $Object.hasOwnProperty.call(message, "bossId"))
                if (!$util.isString(message.bossId))
                    return "bossId: string expected";
            if (message.bossName != null && $Object.hasOwnProperty.call(message, "bossName"))
                if (!$util.isString(message.bossName))
                    return "bossName: string expected";
            if (message.itemId != null && $Object.hasOwnProperty.call(message, "itemId"))
                if (!$util.isString(message.itemId))
                    return "itemId: string expected";
            if (message.itemName != null && $Object.hasOwnProperty.call(message, "itemName"))
                if (!$util.isString(message.itemName))
                    return "itemName: string expected";
            if (message.grantedAt != null && $Object.hasOwnProperty.call(message, "grantedAt"))
                if (!$util.isInteger(message.grantedAt) && !(message.grantedAt && $util.isInteger(message.grantedAt.low) && $util.isInteger(message.grantedAt.high)))
                    return "grantedAt: integer|Long expected";
            if (message.imagePath != null && $Object.hasOwnProperty.call(message, "imagePath"))
                if (!$util.isString(message.imagePath))
                    return "imagePath: string expected";
            if (message.imageAlt != null && $Object.hasOwnProperty.call(message, "imageAlt"))
                if (!$util.isString(message.imageAlt))
                    return "imageAlt: string expected";
            return null;
        };

        /**
         * Creates a Reward message from a plain object. Also converts values to their respective internal types.
         * @function fromObject
         * @memberof realtime.Reward
         * @static
         * @param {Object.<string,*>} object Plain object
         * @returns {realtime.Reward} Reward
         */
        Reward.fromObject = function (object, _depth) {
            if (object instanceof $root.realtime.Reward)
                return object;
            if (!$util.isObject(object))
                throw $TypeError(".realtime.Reward: object expected");
            if (_depth === $undefined)
                _depth = 0;
            if (_depth > $util.recursionLimit)
                throw $Error("max depth exceeded");
            let message = new $root.realtime.Reward();
            if (object.bossId != null)
                if (typeof object.bossId !== "string" || object.bossId.length)
                    message.bossId = $String(object.bossId);
            if (object.bossName != null)
                if (typeof object.bossName !== "string" || object.bossName.length)
                    message.bossName = $String(object.bossName);
            if (object.itemId != null)
                if (typeof object.itemId !== "string" || object.itemId.length)
                    message.itemId = $String(object.itemId);
            if (object.itemName != null)
                if (typeof object.itemName !== "string" || object.itemName.length)
                    message.itemName = $String(object.itemName);
            if (object.grantedAt != null)
                if (typeof object.grantedAt === "object" ? object.grantedAt.low || object.grantedAt.high : $Number(object.grantedAt) !== 0)
                    if ($util.Long)
                        message.grantedAt = $util.Long.fromValue(object.grantedAt, false);
                    else if (typeof object.grantedAt === "string")
                        message.grantedAt = $parseInt(object.grantedAt, 10);
                    else if (typeof object.grantedAt === "number")
                        message.grantedAt = object.grantedAt;
                    else if (typeof object.grantedAt === "object")
                        message.grantedAt = new $util.LongBits(object.grantedAt.low >>> 0, object.grantedAt.high >>> 0).toNumber();
            if (object.imagePath != null)
                if (typeof object.imagePath !== "string" || object.imagePath.length)
                    message.imagePath = $String(object.imagePath);
            if (object.imageAlt != null)
                if (typeof object.imageAlt !== "string" || object.imageAlt.length)
                    message.imageAlt = $String(object.imageAlt);
            return message;
        };

        /**
         * Creates a plain object from a Reward message. Also converts values to other types if specified.
         * @function toObject
         * @memberof realtime.Reward
         * @static
         * @param {realtime.Reward} message Reward
         * @param {$protobuf.IConversionOptions} [options] Conversion options
         * @returns {Object.<string,*>} Plain object
         */
        Reward.toObject = function (message, options, _depth) {
            if (!options)
                options = {};
            if (_depth === $undefined)
                _depth = 0;
            if (_depth > $util.recursionLimit)
                throw $Error("max depth exceeded");
            let object = {};
            if (options.defaults) {
                object.bossId = "";
                object.bossName = "";
                object.itemId = "";
                object.itemName = "";
                if ($util.Long) {
                    let long = new $util.Long(0, 0, false);
                    object.grantedAt = options.longs === $String ? long.toString() : options.longs === $Number ? long.toNumber() : typeof $BigInt !== "undefined" && options.longs === $BigInt ? long.toBigInt() : long;
                } else
                    object.grantedAt = options.longs === $String ? "0" : typeof $BigInt !== "undefined" && options.longs === $BigInt ? $BigInt("0") : 0;
                object.imagePath = "";
                object.imageAlt = "";
            }
            if (message.bossId != null && $Object.hasOwnProperty.call(message, "bossId"))
                object.bossId = message.bossId;
            if (message.bossName != null && $Object.hasOwnProperty.call(message, "bossName"))
                object.bossName = message.bossName;
            if (message.itemId != null && $Object.hasOwnProperty.call(message, "itemId"))
                object.itemId = message.itemId;
            if (message.itemName != null && $Object.hasOwnProperty.call(message, "itemName"))
                object.itemName = message.itemName;
            if (message.grantedAt != null && $Object.hasOwnProperty.call(message, "grantedAt"))
                if (typeof $BigInt !== "undefined" && options.longs === $BigInt)
                    object.grantedAt = typeof message.grantedAt === "number" ? $BigInt(message.grantedAt) : $util.Long.fromBits(message.grantedAt.low >>> 0, message.grantedAt.high >>> 0, false).toBigInt();
                else if (typeof message.grantedAt === "number")
                    object.grantedAt = options.longs === $String ? $String(message.grantedAt) : message.grantedAt;
                else
                    object.grantedAt = options.longs === $String ? $util.Long.prototype.toString.call(message.grantedAt) : options.longs === $Number ? new $util.LongBits(message.grantedAt.low >>> 0, message.grantedAt.high >>> 0).toNumber() : message.grantedAt;
            if (message.imagePath != null && $Object.hasOwnProperty.call(message, "imagePath"))
                object.imagePath = message.imagePath;
            if (message.imageAlt != null && $Object.hasOwnProperty.call(message, "imageAlt"))
                object.imageAlt = message.imageAlt;
            return object;
        };

        /**
         * Converts this Reward to JSON.
         * @function toJSON
         * @memberof realtime.Reward
         * @instance
         * @returns {Object.<string,*>} JSON object
         */
        Reward.prototype.toJSON = function() {
            return Reward.toObject(this, $protobuf.util.toJSONOptions);
        };

        /**
         * Gets the type url for Reward
         * @function getTypeUrl
         * @memberof realtime.Reward
         * @static
         * @param {string} [prefix] Custom type url prefix, defaults to `"type.googleapis.com"`
         * @returns {string} The type url
         */
        Reward.getTypeUrl = function(prefix) {
            if (prefix === $undefined)
                prefix = "type.googleapis.com";
            return prefix + "/realtime.Reward";
        };

        return Reward;
    })();

    realtime.TalentTriggerEvent = (function() {

        /**
         * Properties of a TalentTriggerEvent.
         * @typedef {Object} realtime.TalentTriggerEvent.$Properties
         * @property {string|null} [talentId] TalentTriggerEvent talentId
         * @property {string|null} [name] TalentTriggerEvent name
         * @property {string|null} [effectType] TalentTriggerEvent effectType
         * @property {number|Long|null} [extraDamage] TalentTriggerEvent extraDamage
         * @property {string|null} [message] TalentTriggerEvent message
         * @property {number|null} [partX] TalentTriggerEvent partX
         * @property {number|null} [partY] TalentTriggerEvent partY
         * @property {Array.<Uint8Array>} [$unknowns] Unknown fields preserved while decoding when enabled
         */

        /**
         * Properties of a TalentTriggerEvent.
         * @memberof realtime
         * @interface ITalentTriggerEvent
         * @augments realtime.TalentTriggerEvent.$Properties
         * @deprecated Use realtime.TalentTriggerEvent.$Properties instead.
         */

        /**
         * Shape of a TalentTriggerEvent.
         * @typedef {realtime.TalentTriggerEvent.$Properties} realtime.TalentTriggerEvent.$Shape
         */

        /**
         * Constructs a new TalentTriggerEvent.
         * @memberof realtime
         * @classdesc Represents a TalentTriggerEvent.
         * @constructor
         * @param {realtime.TalentTriggerEvent.$Properties=} [properties] Properties to set
         * @property {Array.<Uint8Array>} [$unknowns] Unknown fields preserved while decoding when enabled
         */
        const TalentTriggerEvent = function (properties) {
            if (properties)
                for (let keys = $Object.keys(properties), i = 0; i < keys.length; ++i)
                    if (properties[keys[i]] != null && keys[i] !== "__proto__")
                        this[keys[i]] = properties[keys[i]];
        };

        /**
         * TalentTriggerEvent talentId.
         * @member {string} talentId
         * @memberof realtime.TalentTriggerEvent
         * @instance
         */
        TalentTriggerEvent.prototype.talentId = "";

        /**
         * TalentTriggerEvent name.
         * @member {string} name
         * @memberof realtime.TalentTriggerEvent
         * @instance
         */
        TalentTriggerEvent.prototype.name = "";

        /**
         * TalentTriggerEvent effectType.
         * @member {string} effectType
         * @memberof realtime.TalentTriggerEvent
         * @instance
         */
        TalentTriggerEvent.prototype.effectType = "";

        /**
         * TalentTriggerEvent extraDamage.
         * @member {number|Long} extraDamage
         * @memberof realtime.TalentTriggerEvent
         * @instance
         */
        TalentTriggerEvent.prototype.extraDamage = $util.Long ? $util.Long.fromBits(0,0,false) : 0;

        /**
         * TalentTriggerEvent message.
         * @member {string} message
         * @memberof realtime.TalentTriggerEvent
         * @instance
         */
        TalentTriggerEvent.prototype.message = "";

        /**
         * TalentTriggerEvent partX.
         * @member {number} partX
         * @memberof realtime.TalentTriggerEvent
         * @instance
         */
        TalentTriggerEvent.prototype.partX = 0;

        /**
         * TalentTriggerEvent partY.
         * @member {number} partY
         * @memberof realtime.TalentTriggerEvent
         * @instance
         */
        TalentTriggerEvent.prototype.partY = 0;

        /**
         * Creates a new TalentTriggerEvent instance using the specified properties.
         * @function create
         * @memberof realtime.TalentTriggerEvent
         * @static
         * @param {realtime.TalentTriggerEvent.$Properties=} [properties] Properties to set
         * @returns {realtime.TalentTriggerEvent} TalentTriggerEvent instance
         * @type {{
         *   (properties: realtime.TalentTriggerEvent.$Shape): realtime.TalentTriggerEvent & realtime.TalentTriggerEvent.$Shape;
         *   (properties?: realtime.TalentTriggerEvent.$Properties): realtime.TalentTriggerEvent;
         * }}
         */
        TalentTriggerEvent.create = function(properties) {
            return new TalentTriggerEvent(properties);
        };

        /**
         * Encodes the specified TalentTriggerEvent message. Does not implicitly {@link realtime.TalentTriggerEvent.verify|verify} messages.
         * @function encode
         * @memberof realtime.TalentTriggerEvent
         * @static
         * @param {realtime.TalentTriggerEvent.$Properties} message TalentTriggerEvent message or plain object to encode
         * @param {$protobuf.Writer} [writer] Writer to encode to
         * @returns {$protobuf.Writer} Writer
         */
        TalentTriggerEvent.encode = function (message, writer, _depth) {
            if (!writer)
                writer = $Writer.create();
            if (_depth === $undefined)
                _depth = 0;
            if (_depth > $util.recursionLimit)
                throw $Error("max depth exceeded");
            if (message.talentId != null && $Object.hasOwnProperty.call(message, "talentId") && message.talentId !== "")
                writer.uint32(/* id 1, wireType 2 =*/10).string(message.talentId);
            if (message.name != null && $Object.hasOwnProperty.call(message, "name") && message.name !== "")
                writer.uint32(/* id 2, wireType 2 =*/18).string(message.name);
            if (message.effectType != null && $Object.hasOwnProperty.call(message, "effectType") && message.effectType !== "")
                writer.uint32(/* id 3, wireType 2 =*/26).string(message.effectType);
            if (message.extraDamage != null && $Object.hasOwnProperty.call(message, "extraDamage") && (typeof message.extraDamage === "object" ? message.extraDamage.low || message.extraDamage.high : message.extraDamage !== 0))
                writer.uint32(/* id 4, wireType 0 =*/32).int64(message.extraDamage);
            if (message.message != null && $Object.hasOwnProperty.call(message, "message") && message.message !== "")
                writer.uint32(/* id 5, wireType 2 =*/42).string(message.message);
            if (message.partX != null && $Object.hasOwnProperty.call(message, "partX") && message.partX !== 0)
                writer.uint32(/* id 6, wireType 0 =*/48).int32(message.partX);
            if (message.partY != null && $Object.hasOwnProperty.call(message, "partY") && message.partY !== 0)
                writer.uint32(/* id 7, wireType 0 =*/56).int32(message.partY);
            if (message.$unknowns != null && $Object.hasOwnProperty.call(message, "$unknowns"))
                for (let i = 0; i < message.$unknowns.length; ++i)
                    writer.raw(message.$unknowns[i]);
            return writer;
        };

        /**
         * Encodes the specified TalentTriggerEvent message, length delimited. Does not implicitly {@link realtime.TalentTriggerEvent.verify|verify} messages.
         * @function encodeDelimited
         * @memberof realtime.TalentTriggerEvent
         * @static
         * @param {realtime.TalentTriggerEvent.$Properties} message TalentTriggerEvent message or plain object to encode
         * @param {$protobuf.Writer} [writer] Writer to encode to
         * @returns {$protobuf.Writer} Writer
         */
        TalentTriggerEvent.encodeDelimited = function(message, writer) {
            return this.encode(message, (writer || $Writer.create()).fork()).ldelim();
        };

        /**
         * Decodes a TalentTriggerEvent message from the specified reader or buffer.
         * @function decode
         * @memberof realtime.TalentTriggerEvent
         * @static
         * @param {$protobuf.Reader|Uint8Array} reader Reader or buffer to decode from
         * @param {number} [length] Message length if known beforehand
         * @returns {realtime.TalentTriggerEvent & realtime.TalentTriggerEvent.$Shape} TalentTriggerEvent
         * @throws {Error} If the payload is not a reader or valid buffer
         * @throws {$protobuf.util.ProtocolError} If required fields are missing
         */
        TalentTriggerEvent.decode = function (reader, length, _end, _depth, _target) {
            if (!(reader instanceof $Reader))
                reader = $Reader.create(reader);
            if (_depth === $undefined)
                _depth = 0;
            if (_depth > $Reader.recursionLimit)
                throw $Error("max depth exceeded");
            let end, message, value;
            if (length === $undefined)
                end = reader.len;
            else {
                end = reader.pos + length;
                if (end > reader.len)
                    throw $RangeError("index out of range");
                length = reader.len;
                reader.len = end;
            }
            message = _target || new $root.realtime.TalentTriggerEvent();
            while (reader.pos < end) {
                let start = reader.pos;
                let tag = reader.tag();
                if (tag === _end) {
                    _end = $undefined;
                    break;
                }
                let wireType = tag & 7;
                switch (tag >>>= 3) {
                case 1: {
                        if (wireType !== 2)
                            break;
                        if ((value = reader.stringVerify()).length)
                            message.talentId = value;
                        else
                            delete message.talentId;
                        continue;
                    }
                case 2: {
                        if (wireType !== 2)
                            break;
                        if ((value = reader.stringVerify()).length)
                            message.name = value;
                        else
                            delete message.name;
                        continue;
                    }
                case 3: {
                        if (wireType !== 2)
                            break;
                        if ((value = reader.stringVerify()).length)
                            message.effectType = value;
                        else
                            delete message.effectType;
                        continue;
                    }
                case 4: {
                        if (wireType !== 0)
                            break;
                        if (typeof (value = reader.int64()) === "object" ? value.low || value.high : value !== 0)
                            message.extraDamage = value;
                        else
                            delete message.extraDamage;
                        continue;
                    }
                case 5: {
                        if (wireType !== 2)
                            break;
                        if ((value = reader.stringVerify()).length)
                            message.message = value;
                        else
                            delete message.message;
                        continue;
                    }
                case 6: {
                        if (wireType !== 0)
                            break;
                        if (value = reader.int32())
                            message.partX = value;
                        else
                            delete message.partX;
                        continue;
                    }
                case 7: {
                        if (wireType !== 0)
                            break;
                        if (value = reader.int32())
                            message.partY = value;
                        else
                            delete message.partY;
                        continue;
                    }
                }
                reader.skipType(wireType, _depth, tag);
                if (!reader.discardUnknown) {
                    $util.makeProp(message, "$unknowns", false);
                    (message.$unknowns || (message.$unknowns = [])).push(reader.raw(start, reader.pos));
                }
            }
            if (length !== $undefined) {
                if (reader.pos !== end)
                    throw $RangeError("index out of range");
                reader.len = length;
            }
            if (_end !== $undefined)
                throw $Error("missing end group");
            return message;
        };

        /**
         * Decodes a TalentTriggerEvent message from the specified reader or buffer, length delimited.
         * @function decodeDelimited
         * @memberof realtime.TalentTriggerEvent
         * @static
         * @param {$protobuf.Reader|Uint8Array} reader Reader or buffer to decode from
         * @returns {realtime.TalentTriggerEvent & realtime.TalentTriggerEvent.$Shape} TalentTriggerEvent
         * @throws {Error} If the payload is not a reader or valid buffer
         * @throws {$protobuf.util.ProtocolError} If required fields are missing
         */
        TalentTriggerEvent.decodeDelimited = function(reader) {
            if (!(reader instanceof $Reader))
                reader = new $Reader(reader);
            return this.decode(reader, reader.size());
        };

        /**
         * Verifies a TalentTriggerEvent message.
         * @function verify
         * @memberof realtime.TalentTriggerEvent
         * @static
         * @param {Object.<string,*>} message Plain object to verify
         * @returns {string|null} `null` if valid, otherwise the reason why it is not
         */
        TalentTriggerEvent.verify = function (message, _depth) {
            if (typeof message !== "object" || message === null)
                return "object expected";
            if (_depth === $undefined)
                _depth = 0;
            if (_depth > $util.recursionLimit)
                return "max depth exceeded";
            if (message.talentId != null && $Object.hasOwnProperty.call(message, "talentId"))
                if (!$util.isString(message.talentId))
                    return "talentId: string expected";
            if (message.name != null && $Object.hasOwnProperty.call(message, "name"))
                if (!$util.isString(message.name))
                    return "name: string expected";
            if (message.effectType != null && $Object.hasOwnProperty.call(message, "effectType"))
                if (!$util.isString(message.effectType))
                    return "effectType: string expected";
            if (message.extraDamage != null && $Object.hasOwnProperty.call(message, "extraDamage"))
                if (!$util.isInteger(message.extraDamage) && !(message.extraDamage && $util.isInteger(message.extraDamage.low) && $util.isInteger(message.extraDamage.high)))
                    return "extraDamage: integer|Long expected";
            if (message.message != null && $Object.hasOwnProperty.call(message, "message"))
                if (!$util.isString(message.message))
                    return "message: string expected";
            if (message.partX != null && $Object.hasOwnProperty.call(message, "partX"))
                if (!$util.isInteger(message.partX))
                    return "partX: integer expected";
            if (message.partY != null && $Object.hasOwnProperty.call(message, "partY"))
                if (!$util.isInteger(message.partY))
                    return "partY: integer expected";
            return null;
        };

        /**
         * Creates a TalentTriggerEvent message from a plain object. Also converts values to their respective internal types.
         * @function fromObject
         * @memberof realtime.TalentTriggerEvent
         * @static
         * @param {Object.<string,*>} object Plain object
         * @returns {realtime.TalentTriggerEvent} TalentTriggerEvent
         */
        TalentTriggerEvent.fromObject = function (object, _depth) {
            if (object instanceof $root.realtime.TalentTriggerEvent)
                return object;
            if (!$util.isObject(object))
                throw $TypeError(".realtime.TalentTriggerEvent: object expected");
            if (_depth === $undefined)
                _depth = 0;
            if (_depth > $util.recursionLimit)
                throw $Error("max depth exceeded");
            let message = new $root.realtime.TalentTriggerEvent();
            if (object.talentId != null)
                if (typeof object.talentId !== "string" || object.talentId.length)
                    message.talentId = $String(object.talentId);
            if (object.name != null)
                if (typeof object.name !== "string" || object.name.length)
                    message.name = $String(object.name);
            if (object.effectType != null)
                if (typeof object.effectType !== "string" || object.effectType.length)
                    message.effectType = $String(object.effectType);
            if (object.extraDamage != null)
                if (typeof object.extraDamage === "object" ? object.extraDamage.low || object.extraDamage.high : $Number(object.extraDamage) !== 0)
                    if ($util.Long)
                        message.extraDamage = $util.Long.fromValue(object.extraDamage, false);
                    else if (typeof object.extraDamage === "string")
                        message.extraDamage = $parseInt(object.extraDamage, 10);
                    else if (typeof object.extraDamage === "number")
                        message.extraDamage = object.extraDamage;
                    else if (typeof object.extraDamage === "object")
                        message.extraDamage = new $util.LongBits(object.extraDamage.low >>> 0, object.extraDamage.high >>> 0).toNumber();
            if (object.message != null)
                if (typeof object.message !== "string" || object.message.length)
                    message.message = $String(object.message);
            if (object.partX != null)
                if ($Number(object.partX) !== 0)
                    message.partX = object.partX | 0;
            if (object.partY != null)
                if ($Number(object.partY) !== 0)
                    message.partY = object.partY | 0;
            return message;
        };

        /**
         * Creates a plain object from a TalentTriggerEvent message. Also converts values to other types if specified.
         * @function toObject
         * @memberof realtime.TalentTriggerEvent
         * @static
         * @param {realtime.TalentTriggerEvent} message TalentTriggerEvent
         * @param {$protobuf.IConversionOptions} [options] Conversion options
         * @returns {Object.<string,*>} Plain object
         */
        TalentTriggerEvent.toObject = function (message, options, _depth) {
            if (!options)
                options = {};
            if (_depth === $undefined)
                _depth = 0;
            if (_depth > $util.recursionLimit)
                throw $Error("max depth exceeded");
            let object = {};
            if (options.defaults) {
                object.talentId = "";
                object.name = "";
                object.effectType = "";
                if ($util.Long) {
                    let long = new $util.Long(0, 0, false);
                    object.extraDamage = options.longs === $String ? long.toString() : options.longs === $Number ? long.toNumber() : typeof $BigInt !== "undefined" && options.longs === $BigInt ? long.toBigInt() : long;
                } else
                    object.extraDamage = options.longs === $String ? "0" : typeof $BigInt !== "undefined" && options.longs === $BigInt ? $BigInt("0") : 0;
                object.message = "";
                object.partX = 0;
                object.partY = 0;
            }
            if (message.talentId != null && $Object.hasOwnProperty.call(message, "talentId"))
                object.talentId = message.talentId;
            if (message.name != null && $Object.hasOwnProperty.call(message, "name"))
                object.name = message.name;
            if (message.effectType != null && $Object.hasOwnProperty.call(message, "effectType"))
                object.effectType = message.effectType;
            if (message.extraDamage != null && $Object.hasOwnProperty.call(message, "extraDamage"))
                if (typeof $BigInt !== "undefined" && options.longs === $BigInt)
                    object.extraDamage = typeof message.extraDamage === "number" ? $BigInt(message.extraDamage) : $util.Long.fromBits(message.extraDamage.low >>> 0, message.extraDamage.high >>> 0, false).toBigInt();
                else if (typeof message.extraDamage === "number")
                    object.extraDamage = options.longs === $String ? $String(message.extraDamage) : message.extraDamage;
                else
                    object.extraDamage = options.longs === $String ? $util.Long.prototype.toString.call(message.extraDamage) : options.longs === $Number ? new $util.LongBits(message.extraDamage.low >>> 0, message.extraDamage.high >>> 0).toNumber() : message.extraDamage;
            if (message.message != null && $Object.hasOwnProperty.call(message, "message"))
                object.message = message.message;
            if (message.partX != null && $Object.hasOwnProperty.call(message, "partX"))
                object.partX = message.partX;
            if (message.partY != null && $Object.hasOwnProperty.call(message, "partY"))
                object.partY = message.partY;
            return object;
        };

        /**
         * Converts this TalentTriggerEvent to JSON.
         * @function toJSON
         * @memberof realtime.TalentTriggerEvent
         * @instance
         * @returns {Object.<string,*>} JSON object
         */
        TalentTriggerEvent.prototype.toJSON = function() {
            return TalentTriggerEvent.toObject(this, $protobuf.util.toJSONOptions);
        };

        /**
         * Gets the type url for TalentTriggerEvent
         * @function getTypeUrl
         * @memberof realtime.TalentTriggerEvent
         * @static
         * @param {string} [prefix] Custom type url prefix, defaults to `"type.googleapis.com"`
         * @returns {string} The type url
         */
        TalentTriggerEvent.getTypeUrl = function(prefix) {
            if (prefix === $undefined)
                prefix = "type.googleapis.com";
            return prefix + "/realtime.TalentTriggerEvent";
        };

        return TalentTriggerEvent;
    })();

    realtime.BossPartStateDelta = (function() {

        /**
         * Properties of a BossPartStateDelta.
         * @typedef {Object} realtime.BossPartStateDelta.$Properties
         * @property {number|null} [x] BossPartStateDelta x
         * @property {number|null} [y] BossPartStateDelta y
         * @property {number|Long|null} [damage] BossPartStateDelta damage
         * @property {number|Long|null} [beforeHp] BossPartStateDelta beforeHp
         * @property {number|Long|null} [afterHp] BossPartStateDelta afterHp
         * @property {string|null} [partType] BossPartStateDelta partType
         * @property {Array.<Uint8Array>} [$unknowns] Unknown fields preserved while decoding when enabled
         */

        /**
         * Properties of a BossPartStateDelta.
         * @memberof realtime
         * @interface IBossPartStateDelta
         * @augments realtime.BossPartStateDelta.$Properties
         * @deprecated Use realtime.BossPartStateDelta.$Properties instead.
         */

        /**
         * Shape of a BossPartStateDelta.
         * @typedef {realtime.BossPartStateDelta.$Properties} realtime.BossPartStateDelta.$Shape
         */

        /**
         * Constructs a new BossPartStateDelta.
         * @memberof realtime
         * @classdesc Represents a BossPartStateDelta.
         * @constructor
         * @param {realtime.BossPartStateDelta.$Properties=} [properties] Properties to set
         * @property {Array.<Uint8Array>} [$unknowns] Unknown fields preserved while decoding when enabled
         */
        const BossPartStateDelta = function (properties) {
            if (properties)
                for (let keys = $Object.keys(properties), i = 0; i < keys.length; ++i)
                    if (properties[keys[i]] != null && keys[i] !== "__proto__")
                        this[keys[i]] = properties[keys[i]];
        };

        /**
         * BossPartStateDelta x.
         * @member {number} x
         * @memberof realtime.BossPartStateDelta
         * @instance
         */
        BossPartStateDelta.prototype.x = 0;

        /**
         * BossPartStateDelta y.
         * @member {number} y
         * @memberof realtime.BossPartStateDelta
         * @instance
         */
        BossPartStateDelta.prototype.y = 0;

        /**
         * BossPartStateDelta damage.
         * @member {number|Long} damage
         * @memberof realtime.BossPartStateDelta
         * @instance
         */
        BossPartStateDelta.prototype.damage = $util.Long ? $util.Long.fromBits(0,0,false) : 0;

        /**
         * BossPartStateDelta beforeHp.
         * @member {number|Long} beforeHp
         * @memberof realtime.BossPartStateDelta
         * @instance
         */
        BossPartStateDelta.prototype.beforeHp = $util.Long ? $util.Long.fromBits(0,0,false) : 0;

        /**
         * BossPartStateDelta afterHp.
         * @member {number|Long} afterHp
         * @memberof realtime.BossPartStateDelta
         * @instance
         */
        BossPartStateDelta.prototype.afterHp = $util.Long ? $util.Long.fromBits(0,0,false) : 0;

        /**
         * BossPartStateDelta partType.
         * @member {string} partType
         * @memberof realtime.BossPartStateDelta
         * @instance
         */
        BossPartStateDelta.prototype.partType = "";

        /**
         * Creates a new BossPartStateDelta instance using the specified properties.
         * @function create
         * @memberof realtime.BossPartStateDelta
         * @static
         * @param {realtime.BossPartStateDelta.$Properties=} [properties] Properties to set
         * @returns {realtime.BossPartStateDelta} BossPartStateDelta instance
         * @type {{
         *   (properties: realtime.BossPartStateDelta.$Shape): realtime.BossPartStateDelta & realtime.BossPartStateDelta.$Shape;
         *   (properties?: realtime.BossPartStateDelta.$Properties): realtime.BossPartStateDelta;
         * }}
         */
        BossPartStateDelta.create = function(properties) {
            return new BossPartStateDelta(properties);
        };

        /**
         * Encodes the specified BossPartStateDelta message. Does not implicitly {@link realtime.BossPartStateDelta.verify|verify} messages.
         * @function encode
         * @memberof realtime.BossPartStateDelta
         * @static
         * @param {realtime.BossPartStateDelta.$Properties} message BossPartStateDelta message or plain object to encode
         * @param {$protobuf.Writer} [writer] Writer to encode to
         * @returns {$protobuf.Writer} Writer
         */
        BossPartStateDelta.encode = function (message, writer, _depth) {
            if (!writer)
                writer = $Writer.create();
            if (_depth === $undefined)
                _depth = 0;
            if (_depth > $util.recursionLimit)
                throw $Error("max depth exceeded");
            if (message.x != null && $Object.hasOwnProperty.call(message, "x") && message.x !== 0)
                writer.uint32(/* id 1, wireType 0 =*/8).int32(message.x);
            if (message.y != null && $Object.hasOwnProperty.call(message, "y") && message.y !== 0)
                writer.uint32(/* id 2, wireType 0 =*/16).int32(message.y);
            if (message.damage != null && $Object.hasOwnProperty.call(message, "damage") && (typeof message.damage === "object" ? message.damage.low || message.damage.high : message.damage !== 0))
                writer.uint32(/* id 3, wireType 0 =*/24).int64(message.damage);
            if (message.beforeHp != null && $Object.hasOwnProperty.call(message, "beforeHp") && (typeof message.beforeHp === "object" ? message.beforeHp.low || message.beforeHp.high : message.beforeHp !== 0))
                writer.uint32(/* id 4, wireType 0 =*/32).int64(message.beforeHp);
            if (message.afterHp != null && $Object.hasOwnProperty.call(message, "afterHp") && (typeof message.afterHp === "object" ? message.afterHp.low || message.afterHp.high : message.afterHp !== 0))
                writer.uint32(/* id 5, wireType 0 =*/40).int64(message.afterHp);
            if (message.partType != null && $Object.hasOwnProperty.call(message, "partType") && message.partType !== "")
                writer.uint32(/* id 6, wireType 2 =*/50).string(message.partType);
            if (message.$unknowns != null && $Object.hasOwnProperty.call(message, "$unknowns"))
                for (let i = 0; i < message.$unknowns.length; ++i)
                    writer.raw(message.$unknowns[i]);
            return writer;
        };

        /**
         * Encodes the specified BossPartStateDelta message, length delimited. Does not implicitly {@link realtime.BossPartStateDelta.verify|verify} messages.
         * @function encodeDelimited
         * @memberof realtime.BossPartStateDelta
         * @static
         * @param {realtime.BossPartStateDelta.$Properties} message BossPartStateDelta message or plain object to encode
         * @param {$protobuf.Writer} [writer] Writer to encode to
         * @returns {$protobuf.Writer} Writer
         */
        BossPartStateDelta.encodeDelimited = function(message, writer) {
            return this.encode(message, (writer || $Writer.create()).fork()).ldelim();
        };

        /**
         * Decodes a BossPartStateDelta message from the specified reader or buffer.
         * @function decode
         * @memberof realtime.BossPartStateDelta
         * @static
         * @param {$protobuf.Reader|Uint8Array} reader Reader or buffer to decode from
         * @param {number} [length] Message length if known beforehand
         * @returns {realtime.BossPartStateDelta & realtime.BossPartStateDelta.$Shape} BossPartStateDelta
         * @throws {Error} If the payload is not a reader or valid buffer
         * @throws {$protobuf.util.ProtocolError} If required fields are missing
         */
        BossPartStateDelta.decode = function (reader, length, _end, _depth, _target) {
            if (!(reader instanceof $Reader))
                reader = $Reader.create(reader);
            if (_depth === $undefined)
                _depth = 0;
            if (_depth > $Reader.recursionLimit)
                throw $Error("max depth exceeded");
            let end, message, value;
            if (length === $undefined)
                end = reader.len;
            else {
                end = reader.pos + length;
                if (end > reader.len)
                    throw $RangeError("index out of range");
                length = reader.len;
                reader.len = end;
            }
            message = _target || new $root.realtime.BossPartStateDelta();
            while (reader.pos < end) {
                let start = reader.pos;
                let tag = reader.tag();
                if (tag === _end) {
                    _end = $undefined;
                    break;
                }
                let wireType = tag & 7;
                switch (tag >>>= 3) {
                case 1: {
                        if (wireType !== 0)
                            break;
                        if (value = reader.int32())
                            message.x = value;
                        else
                            delete message.x;
                        continue;
                    }
                case 2: {
                        if (wireType !== 0)
                            break;
                        if (value = reader.int32())
                            message.y = value;
                        else
                            delete message.y;
                        continue;
                    }
                case 3: {
                        if (wireType !== 0)
                            break;
                        if (typeof (value = reader.int64()) === "object" ? value.low || value.high : value !== 0)
                            message.damage = value;
                        else
                            delete message.damage;
                        continue;
                    }
                case 4: {
                        if (wireType !== 0)
                            break;
                        if (typeof (value = reader.int64()) === "object" ? value.low || value.high : value !== 0)
                            message.beforeHp = value;
                        else
                            delete message.beforeHp;
                        continue;
                    }
                case 5: {
                        if (wireType !== 0)
                            break;
                        if (typeof (value = reader.int64()) === "object" ? value.low || value.high : value !== 0)
                            message.afterHp = value;
                        else
                            delete message.afterHp;
                        continue;
                    }
                case 6: {
                        if (wireType !== 2)
                            break;
                        if ((value = reader.stringVerify()).length)
                            message.partType = value;
                        else
                            delete message.partType;
                        continue;
                    }
                }
                reader.skipType(wireType, _depth, tag);
                if (!reader.discardUnknown) {
                    $util.makeProp(message, "$unknowns", false);
                    (message.$unknowns || (message.$unknowns = [])).push(reader.raw(start, reader.pos));
                }
            }
            if (length !== $undefined) {
                if (reader.pos !== end)
                    throw $RangeError("index out of range");
                reader.len = length;
            }
            if (_end !== $undefined)
                throw $Error("missing end group");
            return message;
        };

        /**
         * Decodes a BossPartStateDelta message from the specified reader or buffer, length delimited.
         * @function decodeDelimited
         * @memberof realtime.BossPartStateDelta
         * @static
         * @param {$protobuf.Reader|Uint8Array} reader Reader or buffer to decode from
         * @returns {realtime.BossPartStateDelta & realtime.BossPartStateDelta.$Shape} BossPartStateDelta
         * @throws {Error} If the payload is not a reader or valid buffer
         * @throws {$protobuf.util.ProtocolError} If required fields are missing
         */
        BossPartStateDelta.decodeDelimited = function(reader) {
            if (!(reader instanceof $Reader))
                reader = new $Reader(reader);
            return this.decode(reader, reader.size());
        };

        /**
         * Verifies a BossPartStateDelta message.
         * @function verify
         * @memberof realtime.BossPartStateDelta
         * @static
         * @param {Object.<string,*>} message Plain object to verify
         * @returns {string|null} `null` if valid, otherwise the reason why it is not
         */
        BossPartStateDelta.verify = function (message, _depth) {
            if (typeof message !== "object" || message === null)
                return "object expected";
            if (_depth === $undefined)
                _depth = 0;
            if (_depth > $util.recursionLimit)
                return "max depth exceeded";
            if (message.x != null && $Object.hasOwnProperty.call(message, "x"))
                if (!$util.isInteger(message.x))
                    return "x: integer expected";
            if (message.y != null && $Object.hasOwnProperty.call(message, "y"))
                if (!$util.isInteger(message.y))
                    return "y: integer expected";
            if (message.damage != null && $Object.hasOwnProperty.call(message, "damage"))
                if (!$util.isInteger(message.damage) && !(message.damage && $util.isInteger(message.damage.low) && $util.isInteger(message.damage.high)))
                    return "damage: integer|Long expected";
            if (message.beforeHp != null && $Object.hasOwnProperty.call(message, "beforeHp"))
                if (!$util.isInteger(message.beforeHp) && !(message.beforeHp && $util.isInteger(message.beforeHp.low) && $util.isInteger(message.beforeHp.high)))
                    return "beforeHp: integer|Long expected";
            if (message.afterHp != null && $Object.hasOwnProperty.call(message, "afterHp"))
                if (!$util.isInteger(message.afterHp) && !(message.afterHp && $util.isInteger(message.afterHp.low) && $util.isInteger(message.afterHp.high)))
                    return "afterHp: integer|Long expected";
            if (message.partType != null && $Object.hasOwnProperty.call(message, "partType"))
                if (!$util.isString(message.partType))
                    return "partType: string expected";
            return null;
        };

        /**
         * Creates a BossPartStateDelta message from a plain object. Also converts values to their respective internal types.
         * @function fromObject
         * @memberof realtime.BossPartStateDelta
         * @static
         * @param {Object.<string,*>} object Plain object
         * @returns {realtime.BossPartStateDelta} BossPartStateDelta
         */
        BossPartStateDelta.fromObject = function (object, _depth) {
            if (object instanceof $root.realtime.BossPartStateDelta)
                return object;
            if (!$util.isObject(object))
                throw $TypeError(".realtime.BossPartStateDelta: object expected");
            if (_depth === $undefined)
                _depth = 0;
            if (_depth > $util.recursionLimit)
                throw $Error("max depth exceeded");
            let message = new $root.realtime.BossPartStateDelta();
            if (object.x != null)
                if ($Number(object.x) !== 0)
                    message.x = object.x | 0;
            if (object.y != null)
                if ($Number(object.y) !== 0)
                    message.y = object.y | 0;
            if (object.damage != null)
                if (typeof object.damage === "object" ? object.damage.low || object.damage.high : $Number(object.damage) !== 0)
                    if ($util.Long)
                        message.damage = $util.Long.fromValue(object.damage, false);
                    else if (typeof object.damage === "string")
                        message.damage = $parseInt(object.damage, 10);
                    else if (typeof object.damage === "number")
                        message.damage = object.damage;
                    else if (typeof object.damage === "object")
                        message.damage = new $util.LongBits(object.damage.low >>> 0, object.damage.high >>> 0).toNumber();
            if (object.beforeHp != null)
                if (typeof object.beforeHp === "object" ? object.beforeHp.low || object.beforeHp.high : $Number(object.beforeHp) !== 0)
                    if ($util.Long)
                        message.beforeHp = $util.Long.fromValue(object.beforeHp, false);
                    else if (typeof object.beforeHp === "string")
                        message.beforeHp = $parseInt(object.beforeHp, 10);
                    else if (typeof object.beforeHp === "number")
                        message.beforeHp = object.beforeHp;
                    else if (typeof object.beforeHp === "object")
                        message.beforeHp = new $util.LongBits(object.beforeHp.low >>> 0, object.beforeHp.high >>> 0).toNumber();
            if (object.afterHp != null)
                if (typeof object.afterHp === "object" ? object.afterHp.low || object.afterHp.high : $Number(object.afterHp) !== 0)
                    if ($util.Long)
                        message.afterHp = $util.Long.fromValue(object.afterHp, false);
                    else if (typeof object.afterHp === "string")
                        message.afterHp = $parseInt(object.afterHp, 10);
                    else if (typeof object.afterHp === "number")
                        message.afterHp = object.afterHp;
                    else if (typeof object.afterHp === "object")
                        message.afterHp = new $util.LongBits(object.afterHp.low >>> 0, object.afterHp.high >>> 0).toNumber();
            if (object.partType != null)
                if (typeof object.partType !== "string" || object.partType.length)
                    message.partType = $String(object.partType);
            return message;
        };

        /**
         * Creates a plain object from a BossPartStateDelta message. Also converts values to other types if specified.
         * @function toObject
         * @memberof realtime.BossPartStateDelta
         * @static
         * @param {realtime.BossPartStateDelta} message BossPartStateDelta
         * @param {$protobuf.IConversionOptions} [options] Conversion options
         * @returns {Object.<string,*>} Plain object
         */
        BossPartStateDelta.toObject = function (message, options, _depth) {
            if (!options)
                options = {};
            if (_depth === $undefined)
                _depth = 0;
            if (_depth > $util.recursionLimit)
                throw $Error("max depth exceeded");
            let object = {};
            if (options.defaults) {
                object.x = 0;
                object.y = 0;
                if ($util.Long) {
                    let long = new $util.Long(0, 0, false);
                    object.damage = options.longs === $String ? long.toString() : options.longs === $Number ? long.toNumber() : typeof $BigInt !== "undefined" && options.longs === $BigInt ? long.toBigInt() : long;
                } else
                    object.damage = options.longs === $String ? "0" : typeof $BigInt !== "undefined" && options.longs === $BigInt ? $BigInt("0") : 0;
                if ($util.Long) {
                    let long = new $util.Long(0, 0, false);
                    object.beforeHp = options.longs === $String ? long.toString() : options.longs === $Number ? long.toNumber() : typeof $BigInt !== "undefined" && options.longs === $BigInt ? long.toBigInt() : long;
                } else
                    object.beforeHp = options.longs === $String ? "0" : typeof $BigInt !== "undefined" && options.longs === $BigInt ? $BigInt("0") : 0;
                if ($util.Long) {
                    let long = new $util.Long(0, 0, false);
                    object.afterHp = options.longs === $String ? long.toString() : options.longs === $Number ? long.toNumber() : typeof $BigInt !== "undefined" && options.longs === $BigInt ? long.toBigInt() : long;
                } else
                    object.afterHp = options.longs === $String ? "0" : typeof $BigInt !== "undefined" && options.longs === $BigInt ? $BigInt("0") : 0;
                object.partType = "";
            }
            if (message.x != null && $Object.hasOwnProperty.call(message, "x"))
                object.x = message.x;
            if (message.y != null && $Object.hasOwnProperty.call(message, "y"))
                object.y = message.y;
            if (message.damage != null && $Object.hasOwnProperty.call(message, "damage"))
                if (typeof $BigInt !== "undefined" && options.longs === $BigInt)
                    object.damage = typeof message.damage === "number" ? $BigInt(message.damage) : $util.Long.fromBits(message.damage.low >>> 0, message.damage.high >>> 0, false).toBigInt();
                else if (typeof message.damage === "number")
                    object.damage = options.longs === $String ? $String(message.damage) : message.damage;
                else
                    object.damage = options.longs === $String ? $util.Long.prototype.toString.call(message.damage) : options.longs === $Number ? new $util.LongBits(message.damage.low >>> 0, message.damage.high >>> 0).toNumber() : message.damage;
            if (message.beforeHp != null && $Object.hasOwnProperty.call(message, "beforeHp"))
                if (typeof $BigInt !== "undefined" && options.longs === $BigInt)
                    object.beforeHp = typeof message.beforeHp === "number" ? $BigInt(message.beforeHp) : $util.Long.fromBits(message.beforeHp.low >>> 0, message.beforeHp.high >>> 0, false).toBigInt();
                else if (typeof message.beforeHp === "number")
                    object.beforeHp = options.longs === $String ? $String(message.beforeHp) : message.beforeHp;
                else
                    object.beforeHp = options.longs === $String ? $util.Long.prototype.toString.call(message.beforeHp) : options.longs === $Number ? new $util.LongBits(message.beforeHp.low >>> 0, message.beforeHp.high >>> 0).toNumber() : message.beforeHp;
            if (message.afterHp != null && $Object.hasOwnProperty.call(message, "afterHp"))
                if (typeof $BigInt !== "undefined" && options.longs === $BigInt)
                    object.afterHp = typeof message.afterHp === "number" ? $BigInt(message.afterHp) : $util.Long.fromBits(message.afterHp.low >>> 0, message.afterHp.high >>> 0, false).toBigInt();
                else if (typeof message.afterHp === "number")
                    object.afterHp = options.longs === $String ? $String(message.afterHp) : message.afterHp;
                else
                    object.afterHp = options.longs === $String ? $util.Long.prototype.toString.call(message.afterHp) : options.longs === $Number ? new $util.LongBits(message.afterHp.low >>> 0, message.afterHp.high >>> 0).toNumber() : message.afterHp;
            if (message.partType != null && $Object.hasOwnProperty.call(message, "partType"))
                object.partType = message.partType;
            return object;
        };

        /**
         * Converts this BossPartStateDelta to JSON.
         * @function toJSON
         * @memberof realtime.BossPartStateDelta
         * @instance
         * @returns {Object.<string,*>} JSON object
         */
        BossPartStateDelta.prototype.toJSON = function() {
            return BossPartStateDelta.toObject(this, $protobuf.util.toJSONOptions);
        };

        /**
         * Gets the type url for BossPartStateDelta
         * @function getTypeUrl
         * @memberof realtime.BossPartStateDelta
         * @static
         * @param {string} [prefix] Custom type url prefix, defaults to `"type.googleapis.com"`
         * @returns {string} The type url
         */
        BossPartStateDelta.getTypeUrl = function(prefix) {
            if (prefix === $undefined)
                prefix = "type.googleapis.com";
            return prefix + "/realtime.BossPartStateDelta";
        };

        return BossPartStateDelta;
    })();

    realtime.TalentBleedState = (function() {

        /**
         * Properties of a TalentBleedState.
         * @typedef {Object} realtime.TalentBleedState.$Properties
         * @property {number|Long|null} [startedAtMs] TalentBleedState startedAtMs
         * @property {number|Long|null} [nextTickAtMs] TalentBleedState nextTickAtMs
         * @property {number|Long|null} [endsAtMs] TalentBleedState endsAtMs
         * @property {number|Long|null} [durationMs] TalentBleedState durationMs
         * @property {number|Long|null} [tickIntervalMs] TalentBleedState tickIntervalMs
         * @property {number|Long|null} [totalTicks] TalentBleedState totalTicks
         * @property {number|Long|null} [appliedTicks] TalentBleedState appliedTicks
         * @property {number|Long|null} [totalDamage] TalentBleedState totalDamage
         * @property {number|Long|null} [appliedDamage] TalentBleedState appliedDamage
         * @property {Array.<Uint8Array>} [$unknowns] Unknown fields preserved while decoding when enabled
         */

        /**
         * Properties of a TalentBleedState.
         * @memberof realtime
         * @interface ITalentBleedState
         * @augments realtime.TalentBleedState.$Properties
         * @deprecated Use realtime.TalentBleedState.$Properties instead.
         */

        /**
         * Shape of a TalentBleedState.
         * @typedef {realtime.TalentBleedState.$Properties} realtime.TalentBleedState.$Shape
         */

        /**
         * Constructs a new TalentBleedState.
         * @memberof realtime
         * @classdesc Represents a TalentBleedState.
         * @constructor
         * @param {realtime.TalentBleedState.$Properties=} [properties] Properties to set
         * @property {Array.<Uint8Array>} [$unknowns] Unknown fields preserved while decoding when enabled
         */
        const TalentBleedState = function (properties) {
            if (properties)
                for (let keys = $Object.keys(properties), i = 0; i < keys.length; ++i)
                    if (properties[keys[i]] != null && keys[i] !== "__proto__")
                        this[keys[i]] = properties[keys[i]];
        };

        /**
         * TalentBleedState startedAtMs.
         * @member {number|Long} startedAtMs
         * @memberof realtime.TalentBleedState
         * @instance
         */
        TalentBleedState.prototype.startedAtMs = $util.Long ? $util.Long.fromBits(0,0,false) : 0;

        /**
         * TalentBleedState nextTickAtMs.
         * @member {number|Long} nextTickAtMs
         * @memberof realtime.TalentBleedState
         * @instance
         */
        TalentBleedState.prototype.nextTickAtMs = $util.Long ? $util.Long.fromBits(0,0,false) : 0;

        /**
         * TalentBleedState endsAtMs.
         * @member {number|Long} endsAtMs
         * @memberof realtime.TalentBleedState
         * @instance
         */
        TalentBleedState.prototype.endsAtMs = $util.Long ? $util.Long.fromBits(0,0,false) : 0;

        /**
         * TalentBleedState durationMs.
         * @member {number|Long} durationMs
         * @memberof realtime.TalentBleedState
         * @instance
         */
        TalentBleedState.prototype.durationMs = $util.Long ? $util.Long.fromBits(0,0,false) : 0;

        /**
         * TalentBleedState tickIntervalMs.
         * @member {number|Long} tickIntervalMs
         * @memberof realtime.TalentBleedState
         * @instance
         */
        TalentBleedState.prototype.tickIntervalMs = $util.Long ? $util.Long.fromBits(0,0,false) : 0;

        /**
         * TalentBleedState totalTicks.
         * @member {number|Long} totalTicks
         * @memberof realtime.TalentBleedState
         * @instance
         */
        TalentBleedState.prototype.totalTicks = $util.Long ? $util.Long.fromBits(0,0,false) : 0;

        /**
         * TalentBleedState appliedTicks.
         * @member {number|Long} appliedTicks
         * @memberof realtime.TalentBleedState
         * @instance
         */
        TalentBleedState.prototype.appliedTicks = $util.Long ? $util.Long.fromBits(0,0,false) : 0;

        /**
         * TalentBleedState totalDamage.
         * @member {number|Long} totalDamage
         * @memberof realtime.TalentBleedState
         * @instance
         */
        TalentBleedState.prototype.totalDamage = $util.Long ? $util.Long.fromBits(0,0,false) : 0;

        /**
         * TalentBleedState appliedDamage.
         * @member {number|Long} appliedDamage
         * @memberof realtime.TalentBleedState
         * @instance
         */
        TalentBleedState.prototype.appliedDamage = $util.Long ? $util.Long.fromBits(0,0,false) : 0;

        /**
         * Creates a new TalentBleedState instance using the specified properties.
         * @function create
         * @memberof realtime.TalentBleedState
         * @static
         * @param {realtime.TalentBleedState.$Properties=} [properties] Properties to set
         * @returns {realtime.TalentBleedState} TalentBleedState instance
         * @type {{
         *   (properties: realtime.TalentBleedState.$Shape): realtime.TalentBleedState & realtime.TalentBleedState.$Shape;
         *   (properties?: realtime.TalentBleedState.$Properties): realtime.TalentBleedState;
         * }}
         */
        TalentBleedState.create = function(properties) {
            return new TalentBleedState(properties);
        };

        /**
         * Encodes the specified TalentBleedState message. Does not implicitly {@link realtime.TalentBleedState.verify|verify} messages.
         * @function encode
         * @memberof realtime.TalentBleedState
         * @static
         * @param {realtime.TalentBleedState.$Properties} message TalentBleedState message or plain object to encode
         * @param {$protobuf.Writer} [writer] Writer to encode to
         * @returns {$protobuf.Writer} Writer
         */
        TalentBleedState.encode = function (message, writer, _depth) {
            if (!writer)
                writer = $Writer.create();
            if (_depth === $undefined)
                _depth = 0;
            if (_depth > $util.recursionLimit)
                throw $Error("max depth exceeded");
            if (message.startedAtMs != null && $Object.hasOwnProperty.call(message, "startedAtMs") && (typeof message.startedAtMs === "object" ? message.startedAtMs.low || message.startedAtMs.high : message.startedAtMs !== 0))
                writer.uint32(/* id 1, wireType 0 =*/8).int64(message.startedAtMs);
            if (message.nextTickAtMs != null && $Object.hasOwnProperty.call(message, "nextTickAtMs") && (typeof message.nextTickAtMs === "object" ? message.nextTickAtMs.low || message.nextTickAtMs.high : message.nextTickAtMs !== 0))
                writer.uint32(/* id 2, wireType 0 =*/16).int64(message.nextTickAtMs);
            if (message.endsAtMs != null && $Object.hasOwnProperty.call(message, "endsAtMs") && (typeof message.endsAtMs === "object" ? message.endsAtMs.low || message.endsAtMs.high : message.endsAtMs !== 0))
                writer.uint32(/* id 3, wireType 0 =*/24).int64(message.endsAtMs);
            if (message.durationMs != null && $Object.hasOwnProperty.call(message, "durationMs") && (typeof message.durationMs === "object" ? message.durationMs.low || message.durationMs.high : message.durationMs !== 0))
                writer.uint32(/* id 4, wireType 0 =*/32).int64(message.durationMs);
            if (message.tickIntervalMs != null && $Object.hasOwnProperty.call(message, "tickIntervalMs") && (typeof message.tickIntervalMs === "object" ? message.tickIntervalMs.low || message.tickIntervalMs.high : message.tickIntervalMs !== 0))
                writer.uint32(/* id 5, wireType 0 =*/40).int64(message.tickIntervalMs);
            if (message.totalTicks != null && $Object.hasOwnProperty.call(message, "totalTicks") && (typeof message.totalTicks === "object" ? message.totalTicks.low || message.totalTicks.high : message.totalTicks !== 0))
                writer.uint32(/* id 6, wireType 0 =*/48).int64(message.totalTicks);
            if (message.appliedTicks != null && $Object.hasOwnProperty.call(message, "appliedTicks") && (typeof message.appliedTicks === "object" ? message.appliedTicks.low || message.appliedTicks.high : message.appliedTicks !== 0))
                writer.uint32(/* id 7, wireType 0 =*/56).int64(message.appliedTicks);
            if (message.totalDamage != null && $Object.hasOwnProperty.call(message, "totalDamage") && (typeof message.totalDamage === "object" ? message.totalDamage.low || message.totalDamage.high : message.totalDamage !== 0))
                writer.uint32(/* id 8, wireType 0 =*/64).int64(message.totalDamage);
            if (message.appliedDamage != null && $Object.hasOwnProperty.call(message, "appliedDamage") && (typeof message.appliedDamage === "object" ? message.appliedDamage.low || message.appliedDamage.high : message.appliedDamage !== 0))
                writer.uint32(/* id 9, wireType 0 =*/72).int64(message.appliedDamage);
            if (message.$unknowns != null && $Object.hasOwnProperty.call(message, "$unknowns"))
                for (let i = 0; i < message.$unknowns.length; ++i)
                    writer.raw(message.$unknowns[i]);
            return writer;
        };

        /**
         * Encodes the specified TalentBleedState message, length delimited. Does not implicitly {@link realtime.TalentBleedState.verify|verify} messages.
         * @function encodeDelimited
         * @memberof realtime.TalentBleedState
         * @static
         * @param {realtime.TalentBleedState.$Properties} message TalentBleedState message or plain object to encode
         * @param {$protobuf.Writer} [writer] Writer to encode to
         * @returns {$protobuf.Writer} Writer
         */
        TalentBleedState.encodeDelimited = function(message, writer) {
            return this.encode(message, (writer || $Writer.create()).fork()).ldelim();
        };

        /**
         * Decodes a TalentBleedState message from the specified reader or buffer.
         * @function decode
         * @memberof realtime.TalentBleedState
         * @static
         * @param {$protobuf.Reader|Uint8Array} reader Reader or buffer to decode from
         * @param {number} [length] Message length if known beforehand
         * @returns {realtime.TalentBleedState & realtime.TalentBleedState.$Shape} TalentBleedState
         * @throws {Error} If the payload is not a reader or valid buffer
         * @throws {$protobuf.util.ProtocolError} If required fields are missing
         */
        TalentBleedState.decode = function (reader, length, _end, _depth, _target) {
            if (!(reader instanceof $Reader))
                reader = $Reader.create(reader);
            if (_depth === $undefined)
                _depth = 0;
            if (_depth > $Reader.recursionLimit)
                throw $Error("max depth exceeded");
            let end, message, value;
            if (length === $undefined)
                end = reader.len;
            else {
                end = reader.pos + length;
                if (end > reader.len)
                    throw $RangeError("index out of range");
                length = reader.len;
                reader.len = end;
            }
            message = _target || new $root.realtime.TalentBleedState();
            while (reader.pos < end) {
                let start = reader.pos;
                let tag = reader.tag();
                if (tag === _end) {
                    _end = $undefined;
                    break;
                }
                let wireType = tag & 7;
                switch (tag >>>= 3) {
                case 1: {
                        if (wireType !== 0)
                            break;
                        if (typeof (value = reader.int64()) === "object" ? value.low || value.high : value !== 0)
                            message.startedAtMs = value;
                        else
                            delete message.startedAtMs;
                        continue;
                    }
                case 2: {
                        if (wireType !== 0)
                            break;
                        if (typeof (value = reader.int64()) === "object" ? value.low || value.high : value !== 0)
                            message.nextTickAtMs = value;
                        else
                            delete message.nextTickAtMs;
                        continue;
                    }
                case 3: {
                        if (wireType !== 0)
                            break;
                        if (typeof (value = reader.int64()) === "object" ? value.low || value.high : value !== 0)
                            message.endsAtMs = value;
                        else
                            delete message.endsAtMs;
                        continue;
                    }
                case 4: {
                        if (wireType !== 0)
                            break;
                        if (typeof (value = reader.int64()) === "object" ? value.low || value.high : value !== 0)
                            message.durationMs = value;
                        else
                            delete message.durationMs;
                        continue;
                    }
                case 5: {
                        if (wireType !== 0)
                            break;
                        if (typeof (value = reader.int64()) === "object" ? value.low || value.high : value !== 0)
                            message.tickIntervalMs = value;
                        else
                            delete message.tickIntervalMs;
                        continue;
                    }
                case 6: {
                        if (wireType !== 0)
                            break;
                        if (typeof (value = reader.int64()) === "object" ? value.low || value.high : value !== 0)
                            message.totalTicks = value;
                        else
                            delete message.totalTicks;
                        continue;
                    }
                case 7: {
                        if (wireType !== 0)
                            break;
                        if (typeof (value = reader.int64()) === "object" ? value.low || value.high : value !== 0)
                            message.appliedTicks = value;
                        else
                            delete message.appliedTicks;
                        continue;
                    }
                case 8: {
                        if (wireType !== 0)
                            break;
                        if (typeof (value = reader.int64()) === "object" ? value.low || value.high : value !== 0)
                            message.totalDamage = value;
                        else
                            delete message.totalDamage;
                        continue;
                    }
                case 9: {
                        if (wireType !== 0)
                            break;
                        if (typeof (value = reader.int64()) === "object" ? value.low || value.high : value !== 0)
                            message.appliedDamage = value;
                        else
                            delete message.appliedDamage;
                        continue;
                    }
                }
                reader.skipType(wireType, _depth, tag);
                if (!reader.discardUnknown) {
                    $util.makeProp(message, "$unknowns", false);
                    (message.$unknowns || (message.$unknowns = [])).push(reader.raw(start, reader.pos));
                }
            }
            if (length !== $undefined) {
                if (reader.pos !== end)
                    throw $RangeError("index out of range");
                reader.len = length;
            }
            if (_end !== $undefined)
                throw $Error("missing end group");
            return message;
        };

        /**
         * Decodes a TalentBleedState message from the specified reader or buffer, length delimited.
         * @function decodeDelimited
         * @memberof realtime.TalentBleedState
         * @static
         * @param {$protobuf.Reader|Uint8Array} reader Reader or buffer to decode from
         * @returns {realtime.TalentBleedState & realtime.TalentBleedState.$Shape} TalentBleedState
         * @throws {Error} If the payload is not a reader or valid buffer
         * @throws {$protobuf.util.ProtocolError} If required fields are missing
         */
        TalentBleedState.decodeDelimited = function(reader) {
            if (!(reader instanceof $Reader))
                reader = new $Reader(reader);
            return this.decode(reader, reader.size());
        };

        /**
         * Verifies a TalentBleedState message.
         * @function verify
         * @memberof realtime.TalentBleedState
         * @static
         * @param {Object.<string,*>} message Plain object to verify
         * @returns {string|null} `null` if valid, otherwise the reason why it is not
         */
        TalentBleedState.verify = function (message, _depth) {
            if (typeof message !== "object" || message === null)
                return "object expected";
            if (_depth === $undefined)
                _depth = 0;
            if (_depth > $util.recursionLimit)
                return "max depth exceeded";
            if (message.startedAtMs != null && $Object.hasOwnProperty.call(message, "startedAtMs"))
                if (!$util.isInteger(message.startedAtMs) && !(message.startedAtMs && $util.isInteger(message.startedAtMs.low) && $util.isInteger(message.startedAtMs.high)))
                    return "startedAtMs: integer|Long expected";
            if (message.nextTickAtMs != null && $Object.hasOwnProperty.call(message, "nextTickAtMs"))
                if (!$util.isInteger(message.nextTickAtMs) && !(message.nextTickAtMs && $util.isInteger(message.nextTickAtMs.low) && $util.isInteger(message.nextTickAtMs.high)))
                    return "nextTickAtMs: integer|Long expected";
            if (message.endsAtMs != null && $Object.hasOwnProperty.call(message, "endsAtMs"))
                if (!$util.isInteger(message.endsAtMs) && !(message.endsAtMs && $util.isInteger(message.endsAtMs.low) && $util.isInteger(message.endsAtMs.high)))
                    return "endsAtMs: integer|Long expected";
            if (message.durationMs != null && $Object.hasOwnProperty.call(message, "durationMs"))
                if (!$util.isInteger(message.durationMs) && !(message.durationMs && $util.isInteger(message.durationMs.low) && $util.isInteger(message.durationMs.high)))
                    return "durationMs: integer|Long expected";
            if (message.tickIntervalMs != null && $Object.hasOwnProperty.call(message, "tickIntervalMs"))
                if (!$util.isInteger(message.tickIntervalMs) && !(message.tickIntervalMs && $util.isInteger(message.tickIntervalMs.low) && $util.isInteger(message.tickIntervalMs.high)))
                    return "tickIntervalMs: integer|Long expected";
            if (message.totalTicks != null && $Object.hasOwnProperty.call(message, "totalTicks"))
                if (!$util.isInteger(message.totalTicks) && !(message.totalTicks && $util.isInteger(message.totalTicks.low) && $util.isInteger(message.totalTicks.high)))
                    return "totalTicks: integer|Long expected";
            if (message.appliedTicks != null && $Object.hasOwnProperty.call(message, "appliedTicks"))
                if (!$util.isInteger(message.appliedTicks) && !(message.appliedTicks && $util.isInteger(message.appliedTicks.low) && $util.isInteger(message.appliedTicks.high)))
                    return "appliedTicks: integer|Long expected";
            if (message.totalDamage != null && $Object.hasOwnProperty.call(message, "totalDamage"))
                if (!$util.isInteger(message.totalDamage) && !(message.totalDamage && $util.isInteger(message.totalDamage.low) && $util.isInteger(message.totalDamage.high)))
                    return "totalDamage: integer|Long expected";
            if (message.appliedDamage != null && $Object.hasOwnProperty.call(message, "appliedDamage"))
                if (!$util.isInteger(message.appliedDamage) && !(message.appliedDamage && $util.isInteger(message.appliedDamage.low) && $util.isInteger(message.appliedDamage.high)))
                    return "appliedDamage: integer|Long expected";
            return null;
        };

        /**
         * Creates a TalentBleedState message from a plain object. Also converts values to their respective internal types.
         * @function fromObject
         * @memberof realtime.TalentBleedState
         * @static
         * @param {Object.<string,*>} object Plain object
         * @returns {realtime.TalentBleedState} TalentBleedState
         */
        TalentBleedState.fromObject = function (object, _depth) {
            if (object instanceof $root.realtime.TalentBleedState)
                return object;
            if (!$util.isObject(object))
                throw $TypeError(".realtime.TalentBleedState: object expected");
            if (_depth === $undefined)
                _depth = 0;
            if (_depth > $util.recursionLimit)
                throw $Error("max depth exceeded");
            let message = new $root.realtime.TalentBleedState();
            if (object.startedAtMs != null)
                if (typeof object.startedAtMs === "object" ? object.startedAtMs.low || object.startedAtMs.high : $Number(object.startedAtMs) !== 0)
                    if ($util.Long)
                        message.startedAtMs = $util.Long.fromValue(object.startedAtMs, false);
                    else if (typeof object.startedAtMs === "string")
                        message.startedAtMs = $parseInt(object.startedAtMs, 10);
                    else if (typeof object.startedAtMs === "number")
                        message.startedAtMs = object.startedAtMs;
                    else if (typeof object.startedAtMs === "object")
                        message.startedAtMs = new $util.LongBits(object.startedAtMs.low >>> 0, object.startedAtMs.high >>> 0).toNumber();
            if (object.nextTickAtMs != null)
                if (typeof object.nextTickAtMs === "object" ? object.nextTickAtMs.low || object.nextTickAtMs.high : $Number(object.nextTickAtMs) !== 0)
                    if ($util.Long)
                        message.nextTickAtMs = $util.Long.fromValue(object.nextTickAtMs, false);
                    else if (typeof object.nextTickAtMs === "string")
                        message.nextTickAtMs = $parseInt(object.nextTickAtMs, 10);
                    else if (typeof object.nextTickAtMs === "number")
                        message.nextTickAtMs = object.nextTickAtMs;
                    else if (typeof object.nextTickAtMs === "object")
                        message.nextTickAtMs = new $util.LongBits(object.nextTickAtMs.low >>> 0, object.nextTickAtMs.high >>> 0).toNumber();
            if (object.endsAtMs != null)
                if (typeof object.endsAtMs === "object" ? object.endsAtMs.low || object.endsAtMs.high : $Number(object.endsAtMs) !== 0)
                    if ($util.Long)
                        message.endsAtMs = $util.Long.fromValue(object.endsAtMs, false);
                    else if (typeof object.endsAtMs === "string")
                        message.endsAtMs = $parseInt(object.endsAtMs, 10);
                    else if (typeof object.endsAtMs === "number")
                        message.endsAtMs = object.endsAtMs;
                    else if (typeof object.endsAtMs === "object")
                        message.endsAtMs = new $util.LongBits(object.endsAtMs.low >>> 0, object.endsAtMs.high >>> 0).toNumber();
            if (object.durationMs != null)
                if (typeof object.durationMs === "object" ? object.durationMs.low || object.durationMs.high : $Number(object.durationMs) !== 0)
                    if ($util.Long)
                        message.durationMs = $util.Long.fromValue(object.durationMs, false);
                    else if (typeof object.durationMs === "string")
                        message.durationMs = $parseInt(object.durationMs, 10);
                    else if (typeof object.durationMs === "number")
                        message.durationMs = object.durationMs;
                    else if (typeof object.durationMs === "object")
                        message.durationMs = new $util.LongBits(object.durationMs.low >>> 0, object.durationMs.high >>> 0).toNumber();
            if (object.tickIntervalMs != null)
                if (typeof object.tickIntervalMs === "object" ? object.tickIntervalMs.low || object.tickIntervalMs.high : $Number(object.tickIntervalMs) !== 0)
                    if ($util.Long)
                        message.tickIntervalMs = $util.Long.fromValue(object.tickIntervalMs, false);
                    else if (typeof object.tickIntervalMs === "string")
                        message.tickIntervalMs = $parseInt(object.tickIntervalMs, 10);
                    else if (typeof object.tickIntervalMs === "number")
                        message.tickIntervalMs = object.tickIntervalMs;
                    else if (typeof object.tickIntervalMs === "object")
                        message.tickIntervalMs = new $util.LongBits(object.tickIntervalMs.low >>> 0, object.tickIntervalMs.high >>> 0).toNumber();
            if (object.totalTicks != null)
                if (typeof object.totalTicks === "object" ? object.totalTicks.low || object.totalTicks.high : $Number(object.totalTicks) !== 0)
                    if ($util.Long)
                        message.totalTicks = $util.Long.fromValue(object.totalTicks, false);
                    else if (typeof object.totalTicks === "string")
                        message.totalTicks = $parseInt(object.totalTicks, 10);
                    else if (typeof object.totalTicks === "number")
                        message.totalTicks = object.totalTicks;
                    else if (typeof object.totalTicks === "object")
                        message.totalTicks = new $util.LongBits(object.totalTicks.low >>> 0, object.totalTicks.high >>> 0).toNumber();
            if (object.appliedTicks != null)
                if (typeof object.appliedTicks === "object" ? object.appliedTicks.low || object.appliedTicks.high : $Number(object.appliedTicks) !== 0)
                    if ($util.Long)
                        message.appliedTicks = $util.Long.fromValue(object.appliedTicks, false);
                    else if (typeof object.appliedTicks === "string")
                        message.appliedTicks = $parseInt(object.appliedTicks, 10);
                    else if (typeof object.appliedTicks === "number")
                        message.appliedTicks = object.appliedTicks;
                    else if (typeof object.appliedTicks === "object")
                        message.appliedTicks = new $util.LongBits(object.appliedTicks.low >>> 0, object.appliedTicks.high >>> 0).toNumber();
            if (object.totalDamage != null)
                if (typeof object.totalDamage === "object" ? object.totalDamage.low || object.totalDamage.high : $Number(object.totalDamage) !== 0)
                    if ($util.Long)
                        message.totalDamage = $util.Long.fromValue(object.totalDamage, false);
                    else if (typeof object.totalDamage === "string")
                        message.totalDamage = $parseInt(object.totalDamage, 10);
                    else if (typeof object.totalDamage === "number")
                        message.totalDamage = object.totalDamage;
                    else if (typeof object.totalDamage === "object")
                        message.totalDamage = new $util.LongBits(object.totalDamage.low >>> 0, object.totalDamage.high >>> 0).toNumber();
            if (object.appliedDamage != null)
                if (typeof object.appliedDamage === "object" ? object.appliedDamage.low || object.appliedDamage.high : $Number(object.appliedDamage) !== 0)
                    if ($util.Long)
                        message.appliedDamage = $util.Long.fromValue(object.appliedDamage, false);
                    else if (typeof object.appliedDamage === "string")
                        message.appliedDamage = $parseInt(object.appliedDamage, 10);
                    else if (typeof object.appliedDamage === "number")
                        message.appliedDamage = object.appliedDamage;
                    else if (typeof object.appliedDamage === "object")
                        message.appliedDamage = new $util.LongBits(object.appliedDamage.low >>> 0, object.appliedDamage.high >>> 0).toNumber();
            return message;
        };

        /**
         * Creates a plain object from a TalentBleedState message. Also converts values to other types if specified.
         * @function toObject
         * @memberof realtime.TalentBleedState
         * @static
         * @param {realtime.TalentBleedState} message TalentBleedState
         * @param {$protobuf.IConversionOptions} [options] Conversion options
         * @returns {Object.<string,*>} Plain object
         */
        TalentBleedState.toObject = function (message, options, _depth) {
            if (!options)
                options = {};
            if (_depth === $undefined)
                _depth = 0;
            if (_depth > $util.recursionLimit)
                throw $Error("max depth exceeded");
            let object = {};
            if (options.defaults) {
                if ($util.Long) {
                    let long = new $util.Long(0, 0, false);
                    object.startedAtMs = options.longs === $String ? long.toString() : options.longs === $Number ? long.toNumber() : typeof $BigInt !== "undefined" && options.longs === $BigInt ? long.toBigInt() : long;
                } else
                    object.startedAtMs = options.longs === $String ? "0" : typeof $BigInt !== "undefined" && options.longs === $BigInt ? $BigInt("0") : 0;
                if ($util.Long) {
                    let long = new $util.Long(0, 0, false);
                    object.nextTickAtMs = options.longs === $String ? long.toString() : options.longs === $Number ? long.toNumber() : typeof $BigInt !== "undefined" && options.longs === $BigInt ? long.toBigInt() : long;
                } else
                    object.nextTickAtMs = options.longs === $String ? "0" : typeof $BigInt !== "undefined" && options.longs === $BigInt ? $BigInt("0") : 0;
                if ($util.Long) {
                    let long = new $util.Long(0, 0, false);
                    object.endsAtMs = options.longs === $String ? long.toString() : options.longs === $Number ? long.toNumber() : typeof $BigInt !== "undefined" && options.longs === $BigInt ? long.toBigInt() : long;
                } else
                    object.endsAtMs = options.longs === $String ? "0" : typeof $BigInt !== "undefined" && options.longs === $BigInt ? $BigInt("0") : 0;
                if ($util.Long) {
                    let long = new $util.Long(0, 0, false);
                    object.durationMs = options.longs === $String ? long.toString() : options.longs === $Number ? long.toNumber() : typeof $BigInt !== "undefined" && options.longs === $BigInt ? long.toBigInt() : long;
                } else
                    object.durationMs = options.longs === $String ? "0" : typeof $BigInt !== "undefined" && options.longs === $BigInt ? $BigInt("0") : 0;
                if ($util.Long) {
                    let long = new $util.Long(0, 0, false);
                    object.tickIntervalMs = options.longs === $String ? long.toString() : options.longs === $Number ? long.toNumber() : typeof $BigInt !== "undefined" && options.longs === $BigInt ? long.toBigInt() : long;
                } else
                    object.tickIntervalMs = options.longs === $String ? "0" : typeof $BigInt !== "undefined" && options.longs === $BigInt ? $BigInt("0") : 0;
                if ($util.Long) {
                    let long = new $util.Long(0, 0, false);
                    object.totalTicks = options.longs === $String ? long.toString() : options.longs === $Number ? long.toNumber() : typeof $BigInt !== "undefined" && options.longs === $BigInt ? long.toBigInt() : long;
                } else
                    object.totalTicks = options.longs === $String ? "0" : typeof $BigInt !== "undefined" && options.longs === $BigInt ? $BigInt("0") : 0;
                if ($util.Long) {
                    let long = new $util.Long(0, 0, false);
                    object.appliedTicks = options.longs === $String ? long.toString() : options.longs === $Number ? long.toNumber() : typeof $BigInt !== "undefined" && options.longs === $BigInt ? long.toBigInt() : long;
                } else
                    object.appliedTicks = options.longs === $String ? "0" : typeof $BigInt !== "undefined" && options.longs === $BigInt ? $BigInt("0") : 0;
                if ($util.Long) {
                    let long = new $util.Long(0, 0, false);
                    object.totalDamage = options.longs === $String ? long.toString() : options.longs === $Number ? long.toNumber() : typeof $BigInt !== "undefined" && options.longs === $BigInt ? long.toBigInt() : long;
                } else
                    object.totalDamage = options.longs === $String ? "0" : typeof $BigInt !== "undefined" && options.longs === $BigInt ? $BigInt("0") : 0;
                if ($util.Long) {
                    let long = new $util.Long(0, 0, false);
                    object.appliedDamage = options.longs === $String ? long.toString() : options.longs === $Number ? long.toNumber() : typeof $BigInt !== "undefined" && options.longs === $BigInt ? long.toBigInt() : long;
                } else
                    object.appliedDamage = options.longs === $String ? "0" : typeof $BigInt !== "undefined" && options.longs === $BigInt ? $BigInt("0") : 0;
            }
            if (message.startedAtMs != null && $Object.hasOwnProperty.call(message, "startedAtMs"))
                if (typeof $BigInt !== "undefined" && options.longs === $BigInt)
                    object.startedAtMs = typeof message.startedAtMs === "number" ? $BigInt(message.startedAtMs) : $util.Long.fromBits(message.startedAtMs.low >>> 0, message.startedAtMs.high >>> 0, false).toBigInt();
                else if (typeof message.startedAtMs === "number")
                    object.startedAtMs = options.longs === $String ? $String(message.startedAtMs) : message.startedAtMs;
                else
                    object.startedAtMs = options.longs === $String ? $util.Long.prototype.toString.call(message.startedAtMs) : options.longs === $Number ? new $util.LongBits(message.startedAtMs.low >>> 0, message.startedAtMs.high >>> 0).toNumber() : message.startedAtMs;
            if (message.nextTickAtMs != null && $Object.hasOwnProperty.call(message, "nextTickAtMs"))
                if (typeof $BigInt !== "undefined" && options.longs === $BigInt)
                    object.nextTickAtMs = typeof message.nextTickAtMs === "number" ? $BigInt(message.nextTickAtMs) : $util.Long.fromBits(message.nextTickAtMs.low >>> 0, message.nextTickAtMs.high >>> 0, false).toBigInt();
                else if (typeof message.nextTickAtMs === "number")
                    object.nextTickAtMs = options.longs === $String ? $String(message.nextTickAtMs) : message.nextTickAtMs;
                else
                    object.nextTickAtMs = options.longs === $String ? $util.Long.prototype.toString.call(message.nextTickAtMs) : options.longs === $Number ? new $util.LongBits(message.nextTickAtMs.low >>> 0, message.nextTickAtMs.high >>> 0).toNumber() : message.nextTickAtMs;
            if (message.endsAtMs != null && $Object.hasOwnProperty.call(message, "endsAtMs"))
                if (typeof $BigInt !== "undefined" && options.longs === $BigInt)
                    object.endsAtMs = typeof message.endsAtMs === "number" ? $BigInt(message.endsAtMs) : $util.Long.fromBits(message.endsAtMs.low >>> 0, message.endsAtMs.high >>> 0, false).toBigInt();
                else if (typeof message.endsAtMs === "number")
                    object.endsAtMs = options.longs === $String ? $String(message.endsAtMs) : message.endsAtMs;
                else
                    object.endsAtMs = options.longs === $String ? $util.Long.prototype.toString.call(message.endsAtMs) : options.longs === $Number ? new $util.LongBits(message.endsAtMs.low >>> 0, message.endsAtMs.high >>> 0).toNumber() : message.endsAtMs;
            if (message.durationMs != null && $Object.hasOwnProperty.call(message, "durationMs"))
                if (typeof $BigInt !== "undefined" && options.longs === $BigInt)
                    object.durationMs = typeof message.durationMs === "number" ? $BigInt(message.durationMs) : $util.Long.fromBits(message.durationMs.low >>> 0, message.durationMs.high >>> 0, false).toBigInt();
                else if (typeof message.durationMs === "number")
                    object.durationMs = options.longs === $String ? $String(message.durationMs) : message.durationMs;
                else
                    object.durationMs = options.longs === $String ? $util.Long.prototype.toString.call(message.durationMs) : options.longs === $Number ? new $util.LongBits(message.durationMs.low >>> 0, message.durationMs.high >>> 0).toNumber() : message.durationMs;
            if (message.tickIntervalMs != null && $Object.hasOwnProperty.call(message, "tickIntervalMs"))
                if (typeof $BigInt !== "undefined" && options.longs === $BigInt)
                    object.tickIntervalMs = typeof message.tickIntervalMs === "number" ? $BigInt(message.tickIntervalMs) : $util.Long.fromBits(message.tickIntervalMs.low >>> 0, message.tickIntervalMs.high >>> 0, false).toBigInt();
                else if (typeof message.tickIntervalMs === "number")
                    object.tickIntervalMs = options.longs === $String ? $String(message.tickIntervalMs) : message.tickIntervalMs;
                else
                    object.tickIntervalMs = options.longs === $String ? $util.Long.prototype.toString.call(message.tickIntervalMs) : options.longs === $Number ? new $util.LongBits(message.tickIntervalMs.low >>> 0, message.tickIntervalMs.high >>> 0).toNumber() : message.tickIntervalMs;
            if (message.totalTicks != null && $Object.hasOwnProperty.call(message, "totalTicks"))
                if (typeof $BigInt !== "undefined" && options.longs === $BigInt)
                    object.totalTicks = typeof message.totalTicks === "number" ? $BigInt(message.totalTicks) : $util.Long.fromBits(message.totalTicks.low >>> 0, message.totalTicks.high >>> 0, false).toBigInt();
                else if (typeof message.totalTicks === "number")
                    object.totalTicks = options.longs === $String ? $String(message.totalTicks) : message.totalTicks;
                else
                    object.totalTicks = options.longs === $String ? $util.Long.prototype.toString.call(message.totalTicks) : options.longs === $Number ? new $util.LongBits(message.totalTicks.low >>> 0, message.totalTicks.high >>> 0).toNumber() : message.totalTicks;
            if (message.appliedTicks != null && $Object.hasOwnProperty.call(message, "appliedTicks"))
                if (typeof $BigInt !== "undefined" && options.longs === $BigInt)
                    object.appliedTicks = typeof message.appliedTicks === "number" ? $BigInt(message.appliedTicks) : $util.Long.fromBits(message.appliedTicks.low >>> 0, message.appliedTicks.high >>> 0, false).toBigInt();
                else if (typeof message.appliedTicks === "number")
                    object.appliedTicks = options.longs === $String ? $String(message.appliedTicks) : message.appliedTicks;
                else
                    object.appliedTicks = options.longs === $String ? $util.Long.prototype.toString.call(message.appliedTicks) : options.longs === $Number ? new $util.LongBits(message.appliedTicks.low >>> 0, message.appliedTicks.high >>> 0).toNumber() : message.appliedTicks;
            if (message.totalDamage != null && $Object.hasOwnProperty.call(message, "totalDamage"))
                if (typeof $BigInt !== "undefined" && options.longs === $BigInt)
                    object.totalDamage = typeof message.totalDamage === "number" ? $BigInt(message.totalDamage) : $util.Long.fromBits(message.totalDamage.low >>> 0, message.totalDamage.high >>> 0, false).toBigInt();
                else if (typeof message.totalDamage === "number")
                    object.totalDamage = options.longs === $String ? $String(message.totalDamage) : message.totalDamage;
                else
                    object.totalDamage = options.longs === $String ? $util.Long.prototype.toString.call(message.totalDamage) : options.longs === $Number ? new $util.LongBits(message.totalDamage.low >>> 0, message.totalDamage.high >>> 0).toNumber() : message.totalDamage;
            if (message.appliedDamage != null && $Object.hasOwnProperty.call(message, "appliedDamage"))
                if (typeof $BigInt !== "undefined" && options.longs === $BigInt)
                    object.appliedDamage = typeof message.appliedDamage === "number" ? $BigInt(message.appliedDamage) : $util.Long.fromBits(message.appliedDamage.low >>> 0, message.appliedDamage.high >>> 0, false).toBigInt();
                else if (typeof message.appliedDamage === "number")
                    object.appliedDamage = options.longs === $String ? $String(message.appliedDamage) : message.appliedDamage;
                else
                    object.appliedDamage = options.longs === $String ? $util.Long.prototype.toString.call(message.appliedDamage) : options.longs === $Number ? new $util.LongBits(message.appliedDamage.low >>> 0, message.appliedDamage.high >>> 0).toNumber() : message.appliedDamage;
            return object;
        };

        /**
         * Converts this TalentBleedState to JSON.
         * @function toJSON
         * @memberof realtime.TalentBleedState
         * @instance
         * @returns {Object.<string,*>} JSON object
         */
        TalentBleedState.prototype.toJSON = function() {
            return TalentBleedState.toObject(this, $protobuf.util.toJSONOptions);
        };

        /**
         * Gets the type url for TalentBleedState
         * @function getTypeUrl
         * @memberof realtime.TalentBleedState
         * @static
         * @param {string} [prefix] Custom type url prefix, defaults to `"type.googleapis.com"`
         * @returns {string} The type url
         */
        TalentBleedState.getTypeUrl = function(prefix) {
            if (prefix === $undefined)
                prefix = "type.googleapis.com";
            return prefix + "/realtime.TalentBleedState";
        };

        return TalentBleedState;
    })();

    realtime.TalentCombatState = (function() {

        /**
         * Properties of a TalentCombatState.
         * @typedef {Object} realtime.TalentCombatState.$Properties
         * @property {number|null} [omenStacks] TalentCombatState omenStacks
         * @property {Object.<string,realtime.TalentBleedState.$Properties>|null} [bleeds] TalentCombatState bleeds
         * @property {Array.<number>|null} [collapseParts] TalentCombatState collapseParts
         * @property {number|Long|null} [collapseEndsAt] TalentCombatState collapseEndsAt
         * @property {number|Long|null} [collapseDuration] TalentCombatState collapseDuration
         * @property {Array.<number>|null} [doomMarks] TalentCombatState doomMarks
         * @property {boolean|null} [hasTriggeredDoom] TalentCombatState hasTriggeredDoom
         * @property {Object.<string,number|Long>|null} [doomMarkCumDamage] TalentCombatState doomMarkCumDamage
         * @property {number|null} [silverStormRemaining] TalentCombatState silverStormRemaining
         * @property {number|Long|null} [silverStormEndsAt] TalentCombatState silverStormEndsAt
         * @property {boolean|null} [silverStormActive] TalentCombatState silverStormActive
         * @property {string|null} [autoStrikeTargetPart] TalentCombatState autoStrikeTargetPart
         * @property {number|Long|null} [autoStrikeComboCount] TalentCombatState autoStrikeComboCount
         * @property {number|Long|null} [autoStrikeExpiresAt] TalentCombatState autoStrikeExpiresAt
         * @property {number|Long|null} [lastFinalCutAt] TalentCombatState lastFinalCutAt
         * @property {Object.<string,number|Long>|null} [judgmentDayUsed] TalentCombatState judgmentDayUsed
         * @property {number|Long|null} [judgmentDayCooldownSec] TalentCombatState judgmentDayCooldownSec
         * @property {Object.<string,number|Long>|null} [partHeavyClickCount] TalentCombatState partHeavyClickCount
         * @property {Object.<string,number|Long>|null} [partJudgmentDayCount] TalentCombatState partJudgmentDayCount
         * @property {Object.<string,number|Long>|null} [partRetainedClicks] TalentCombatState partRetainedClicks
         * @property {Object.<string,number|Long>|null} [partStormComboCount] TalentCombatState partStormComboCount
         * @property {Object.<string,number|Long>|null} [skinnerParts] TalentCombatState skinnerParts
         * @property {Object.<string,number|Long>|null} [skinnerDurationByPart] TalentCombatState skinnerDurationByPart
         * @property {number|Long|null} [skinnerCooldownEndsAt] TalentCombatState skinnerCooldownEndsAt
         * @property {number|Long|null} [skinnerCooldownDuration] TalentCombatState skinnerCooldownDuration
         * @property {number|Long|null} [normalTriggerCount] TalentCombatState normalTriggerCount
         * @property {number|Long|null} [armorTriggerCount] TalentCombatState armorTriggerCount
         * @property {number|Long|null} [judgmentDayTriggerCount] TalentCombatState judgmentDayTriggerCount
         * @property {number|Long|null} [autoStrikeTriggerCount] TalentCombatState autoStrikeTriggerCount
         * @property {number|Long|null} [autoStrikeWindowSec] TalentCombatState autoStrikeWindowSec
         * @property {string|null} [magicEchoTargetPart] TalentCombatState magicEchoTargetPart
         * @property {number|Long|null} [magicEchoStacks] TalentCombatState magicEchoStacks
         * @property {number|Long|null} [magicEchoExpiresAt] TalentCombatState magicEchoExpiresAt
         * @property {number|Long|null} [magicEchoCooldownEndsAt] TalentCombatState magicEchoCooldownEndsAt
         * @property {number|Long|null} [magicEchoWindowSec] TalentCombatState magicEchoWindowSec
         * @property {number|Long|null} [magicEchoRequiredHits] TalentCombatState magicEchoRequiredHits
         * @property {number|Long|null} [magicEchoCooldownSec] TalentCombatState magicEchoCooldownSec
         * @property {number|Long|null} [magicUltimateTrigger] TalentCombatState magicUltimateTrigger
         * @property {number|Long|null} [magicUltimateCooldown] TalentCombatState magicUltimateCooldown
         * @property {number|Long|null} [magicUltimateCooldownAt] TalentCombatState magicUltimateCooldownAt
         * @property {Object.<string,number|Long>|null} [partMagicTriggerCount] TalentCombatState partMagicTriggerCount
         * @property {Array.<Uint8Array>} [$unknowns] Unknown fields preserved while decoding when enabled
         */

        /**
         * Properties of a TalentCombatState.
         * @memberof realtime
         * @interface ITalentCombatState
         * @augments realtime.TalentCombatState.$Properties
         * @deprecated Use realtime.TalentCombatState.$Properties instead.
         */

        /**
         * Shape of a TalentCombatState.
         * @typedef {realtime.TalentCombatState.$Properties} realtime.TalentCombatState.$Shape
         */

        /**
         * Constructs a new TalentCombatState.
         * @memberof realtime
         * @classdesc Represents a TalentCombatState.
         * @constructor
         * @param {realtime.TalentCombatState.$Properties=} [properties] Properties to set
         * @property {Array.<Uint8Array>} [$unknowns] Unknown fields preserved while decoding when enabled
         */
        const TalentCombatState = function (properties) {
            this.bleeds = {};
            this.collapseParts = [];
            this.doomMarks = [];
            this.doomMarkCumDamage = {};
            this.judgmentDayUsed = {};
            this.partHeavyClickCount = {};
            this.partJudgmentDayCount = {};
            this.partRetainedClicks = {};
            this.partStormComboCount = {};
            this.skinnerParts = {};
            this.skinnerDurationByPart = {};
            this.partMagicTriggerCount = {};
            if (properties)
                for (let keys = $Object.keys(properties), i = 0; i < keys.length; ++i)
                    if (properties[keys[i]] != null && keys[i] !== "__proto__")
                        this[keys[i]] = properties[keys[i]];
        };

        /**
         * TalentCombatState omenStacks.
         * @member {number} omenStacks
         * @memberof realtime.TalentCombatState
         * @instance
         */
        TalentCombatState.prototype.omenStacks = 0;

        /**
         * TalentCombatState bleeds.
         * @member {Object.<string,realtime.TalentBleedState.$Properties>} bleeds
         * @memberof realtime.TalentCombatState
         * @instance
         */
        TalentCombatState.prototype.bleeds = $util.emptyObject;

        /**
         * TalentCombatState collapseParts.
         * @member {Array.<number>} collapseParts
         * @memberof realtime.TalentCombatState
         * @instance
         */
        TalentCombatState.prototype.collapseParts = $util.emptyArray;

        /**
         * TalentCombatState collapseEndsAt.
         * @member {number|Long} collapseEndsAt
         * @memberof realtime.TalentCombatState
         * @instance
         */
        TalentCombatState.prototype.collapseEndsAt = $util.Long ? $util.Long.fromBits(0,0,false) : 0;

        /**
         * TalentCombatState collapseDuration.
         * @member {number|Long} collapseDuration
         * @memberof realtime.TalentCombatState
         * @instance
         */
        TalentCombatState.prototype.collapseDuration = $util.Long ? $util.Long.fromBits(0,0,false) : 0;

        /**
         * TalentCombatState doomMarks.
         * @member {Array.<number>} doomMarks
         * @memberof realtime.TalentCombatState
         * @instance
         */
        TalentCombatState.prototype.doomMarks = $util.emptyArray;

        /**
         * TalentCombatState hasTriggeredDoom.
         * @member {boolean} hasTriggeredDoom
         * @memberof realtime.TalentCombatState
         * @instance
         */
        TalentCombatState.prototype.hasTriggeredDoom = false;

        /**
         * TalentCombatState doomMarkCumDamage.
         * @member {Object.<string,number|Long>} doomMarkCumDamage
         * @memberof realtime.TalentCombatState
         * @instance
         */
        TalentCombatState.prototype.doomMarkCumDamage = $util.emptyObject;

        /**
         * TalentCombatState silverStormRemaining.
         * @member {number} silverStormRemaining
         * @memberof realtime.TalentCombatState
         * @instance
         */
        TalentCombatState.prototype.silverStormRemaining = 0;

        /**
         * TalentCombatState silverStormEndsAt.
         * @member {number|Long} silverStormEndsAt
         * @memberof realtime.TalentCombatState
         * @instance
         */
        TalentCombatState.prototype.silverStormEndsAt = $util.Long ? $util.Long.fromBits(0,0,false) : 0;

        /**
         * TalentCombatState silverStormActive.
         * @member {boolean} silverStormActive
         * @memberof realtime.TalentCombatState
         * @instance
         */
        TalentCombatState.prototype.silverStormActive = false;

        /**
         * TalentCombatState autoStrikeTargetPart.
         * @member {string} autoStrikeTargetPart
         * @memberof realtime.TalentCombatState
         * @instance
         */
        TalentCombatState.prototype.autoStrikeTargetPart = "";

        /**
         * TalentCombatState autoStrikeComboCount.
         * @member {number|Long} autoStrikeComboCount
         * @memberof realtime.TalentCombatState
         * @instance
         */
        TalentCombatState.prototype.autoStrikeComboCount = $util.Long ? $util.Long.fromBits(0,0,false) : 0;

        /**
         * TalentCombatState autoStrikeExpiresAt.
         * @member {number|Long} autoStrikeExpiresAt
         * @memberof realtime.TalentCombatState
         * @instance
         */
        TalentCombatState.prototype.autoStrikeExpiresAt = $util.Long ? $util.Long.fromBits(0,0,false) : 0;

        /**
         * TalentCombatState lastFinalCutAt.
         * @member {number|Long} lastFinalCutAt
         * @memberof realtime.TalentCombatState
         * @instance
         */
        TalentCombatState.prototype.lastFinalCutAt = $util.Long ? $util.Long.fromBits(0,0,false) : 0;

        /**
         * TalentCombatState judgmentDayUsed.
         * @member {Object.<string,number|Long>} judgmentDayUsed
         * @memberof realtime.TalentCombatState
         * @instance
         */
        TalentCombatState.prototype.judgmentDayUsed = $util.emptyObject;

        /**
         * TalentCombatState judgmentDayCooldownSec.
         * @member {number|Long} judgmentDayCooldownSec
         * @memberof realtime.TalentCombatState
         * @instance
         */
        TalentCombatState.prototype.judgmentDayCooldownSec = $util.Long ? $util.Long.fromBits(0,0,false) : 0;

        /**
         * TalentCombatState partHeavyClickCount.
         * @member {Object.<string,number|Long>} partHeavyClickCount
         * @memberof realtime.TalentCombatState
         * @instance
         */
        TalentCombatState.prototype.partHeavyClickCount = $util.emptyObject;

        /**
         * TalentCombatState partJudgmentDayCount.
         * @member {Object.<string,number|Long>} partJudgmentDayCount
         * @memberof realtime.TalentCombatState
         * @instance
         */
        TalentCombatState.prototype.partJudgmentDayCount = $util.emptyObject;

        /**
         * TalentCombatState partRetainedClicks.
         * @member {Object.<string,number|Long>} partRetainedClicks
         * @memberof realtime.TalentCombatState
         * @instance
         */
        TalentCombatState.prototype.partRetainedClicks = $util.emptyObject;

        /**
         * TalentCombatState partStormComboCount.
         * @member {Object.<string,number|Long>} partStormComboCount
         * @memberof realtime.TalentCombatState
         * @instance
         */
        TalentCombatState.prototype.partStormComboCount = $util.emptyObject;

        /**
         * TalentCombatState skinnerParts.
         * @member {Object.<string,number|Long>} skinnerParts
         * @memberof realtime.TalentCombatState
         * @instance
         */
        TalentCombatState.prototype.skinnerParts = $util.emptyObject;

        /**
         * TalentCombatState skinnerDurationByPart.
         * @member {Object.<string,number|Long>} skinnerDurationByPart
         * @memberof realtime.TalentCombatState
         * @instance
         */
        TalentCombatState.prototype.skinnerDurationByPart = $util.emptyObject;

        /**
         * TalentCombatState skinnerCooldownEndsAt.
         * @member {number|Long} skinnerCooldownEndsAt
         * @memberof realtime.TalentCombatState
         * @instance
         */
        TalentCombatState.prototype.skinnerCooldownEndsAt = $util.Long ? $util.Long.fromBits(0,0,false) : 0;

        /**
         * TalentCombatState skinnerCooldownDuration.
         * @member {number|Long} skinnerCooldownDuration
         * @memberof realtime.TalentCombatState
         * @instance
         */
        TalentCombatState.prototype.skinnerCooldownDuration = $util.Long ? $util.Long.fromBits(0,0,false) : 0;

        /**
         * TalentCombatState normalTriggerCount.
         * @member {number|Long} normalTriggerCount
         * @memberof realtime.TalentCombatState
         * @instance
         */
        TalentCombatState.prototype.normalTriggerCount = $util.Long ? $util.Long.fromBits(0,0,false) : 0;

        /**
         * TalentCombatState armorTriggerCount.
         * @member {number|Long} armorTriggerCount
         * @memberof realtime.TalentCombatState
         * @instance
         */
        TalentCombatState.prototype.armorTriggerCount = $util.Long ? $util.Long.fromBits(0,0,false) : 0;

        /**
         * TalentCombatState judgmentDayTriggerCount.
         * @member {number|Long} judgmentDayTriggerCount
         * @memberof realtime.TalentCombatState
         * @instance
         */
        TalentCombatState.prototype.judgmentDayTriggerCount = $util.Long ? $util.Long.fromBits(0,0,false) : 0;

        /**
         * TalentCombatState autoStrikeTriggerCount.
         * @member {number|Long} autoStrikeTriggerCount
         * @memberof realtime.TalentCombatState
         * @instance
         */
        TalentCombatState.prototype.autoStrikeTriggerCount = $util.Long ? $util.Long.fromBits(0,0,false) : 0;

        /**
         * TalentCombatState autoStrikeWindowSec.
         * @member {number|Long} autoStrikeWindowSec
         * @memberof realtime.TalentCombatState
         * @instance
         */
        TalentCombatState.prototype.autoStrikeWindowSec = $util.Long ? $util.Long.fromBits(0,0,false) : 0;

        /**
         * TalentCombatState magicEchoTargetPart.
         * @member {string} magicEchoTargetPart
         * @memberof realtime.TalentCombatState
         * @instance
         */
        TalentCombatState.prototype.magicEchoTargetPart = "";

        /**
         * TalentCombatState magicEchoStacks.
         * @member {number|Long} magicEchoStacks
         * @memberof realtime.TalentCombatState
         * @instance
         */
        TalentCombatState.prototype.magicEchoStacks = $util.Long ? $util.Long.fromBits(0,0,false) : 0;

        /**
         * TalentCombatState magicEchoExpiresAt.
         * @member {number|Long} magicEchoExpiresAt
         * @memberof realtime.TalentCombatState
         * @instance
         */
        TalentCombatState.prototype.magicEchoExpiresAt = $util.Long ? $util.Long.fromBits(0,0,false) : 0;

        /**
         * TalentCombatState magicEchoCooldownEndsAt.
         * @member {number|Long} magicEchoCooldownEndsAt
         * @memberof realtime.TalentCombatState
         * @instance
         */
        TalentCombatState.prototype.magicEchoCooldownEndsAt = $util.Long ? $util.Long.fromBits(0,0,false) : 0;

        /**
         * TalentCombatState magicEchoWindowSec.
         * @member {number|Long} magicEchoWindowSec
         * @memberof realtime.TalentCombatState
         * @instance
         */
        TalentCombatState.prototype.magicEchoWindowSec = $util.Long ? $util.Long.fromBits(0,0,false) : 0;

        /**
         * TalentCombatState magicEchoRequiredHits.
         * @member {number|Long} magicEchoRequiredHits
         * @memberof realtime.TalentCombatState
         * @instance
         */
        TalentCombatState.prototype.magicEchoRequiredHits = $util.Long ? $util.Long.fromBits(0,0,false) : 0;

        /**
         * TalentCombatState magicEchoCooldownSec.
         * @member {number|Long} magicEchoCooldownSec
         * @memberof realtime.TalentCombatState
         * @instance
         */
        TalentCombatState.prototype.magicEchoCooldownSec = $util.Long ? $util.Long.fromBits(0,0,false) : 0;

        /**
         * TalentCombatState magicUltimateTrigger.
         * @member {number|Long} magicUltimateTrigger
         * @memberof realtime.TalentCombatState
         * @instance
         */
        TalentCombatState.prototype.magicUltimateTrigger = $util.Long ? $util.Long.fromBits(0,0,false) : 0;

        /**
         * TalentCombatState magicUltimateCooldown.
         * @member {number|Long} magicUltimateCooldown
         * @memberof realtime.TalentCombatState
         * @instance
         */
        TalentCombatState.prototype.magicUltimateCooldown = $util.Long ? $util.Long.fromBits(0,0,false) : 0;

        /**
         * TalentCombatState magicUltimateCooldownAt.
         * @member {number|Long} magicUltimateCooldownAt
         * @memberof realtime.TalentCombatState
         * @instance
         */
        TalentCombatState.prototype.magicUltimateCooldownAt = $util.Long ? $util.Long.fromBits(0,0,false) : 0;

        /**
         * TalentCombatState partMagicTriggerCount.
         * @member {Object.<string,number|Long>} partMagicTriggerCount
         * @memberof realtime.TalentCombatState
         * @instance
         */
        TalentCombatState.prototype.partMagicTriggerCount = $util.emptyObject;

        /**
         * Creates a new TalentCombatState instance using the specified properties.
         * @function create
         * @memberof realtime.TalentCombatState
         * @static
         * @param {realtime.TalentCombatState.$Properties=} [properties] Properties to set
         * @returns {realtime.TalentCombatState} TalentCombatState instance
         * @type {{
         *   (properties: realtime.TalentCombatState.$Shape): realtime.TalentCombatState & realtime.TalentCombatState.$Shape;
         *   (properties?: realtime.TalentCombatState.$Properties): realtime.TalentCombatState;
         * }}
         */
        TalentCombatState.create = function(properties) {
            return new TalentCombatState(properties);
        };

        /**
         * Encodes the specified TalentCombatState message. Does not implicitly {@link realtime.TalentCombatState.verify|verify} messages.
         * @function encode
         * @memberof realtime.TalentCombatState
         * @static
         * @param {realtime.TalentCombatState.$Properties} message TalentCombatState message or plain object to encode
         * @param {$protobuf.Writer} [writer] Writer to encode to
         * @returns {$protobuf.Writer} Writer
         */
        TalentCombatState.encode = function (message, writer, _depth) {
            if (!writer)
                writer = $Writer.create();
            if (_depth === $undefined)
                _depth = 0;
            if (_depth > $util.recursionLimit)
                throw $Error("max depth exceeded");
            if (message.omenStacks != null && $Object.hasOwnProperty.call(message, "omenStacks") && message.omenStacks !== 0)
                writer.uint32(/* id 1, wireType 0 =*/8).int32(message.omenStacks);
            if (message.bleeds != null && $Object.hasOwnProperty.call(message, "bleeds"))
                for (let keys = $Object.keys(message.bleeds), i = 0; i < keys.length; ++i) {
                    writer.uint32(/* id 2, wireType 2 =*/18).fork().uint32(/* id 1, wireType 2 =*/10).string(keys[i]);
                    $root.realtime.TalentBleedState.encode(message.bleeds[keys[i]], writer.uint32(/* id 2, wireType 2 =*/18).fork(), _depth + 1).ldelim().ldelim();
                }
            if (message.collapseParts != null && message.collapseParts.length)
                writer.uint32(/* id 3, wireType 2 =*/26).int32s(message.collapseParts);
            if (message.collapseEndsAt != null && $Object.hasOwnProperty.call(message, "collapseEndsAt") && (typeof message.collapseEndsAt === "object" ? message.collapseEndsAt.low || message.collapseEndsAt.high : message.collapseEndsAt !== 0))
                writer.uint32(/* id 4, wireType 0 =*/32).int64(message.collapseEndsAt);
            if (message.collapseDuration != null && $Object.hasOwnProperty.call(message, "collapseDuration") && (typeof message.collapseDuration === "object" ? message.collapseDuration.low || message.collapseDuration.high : message.collapseDuration !== 0))
                writer.uint32(/* id 5, wireType 0 =*/40).int64(message.collapseDuration);
            if (message.doomMarks != null && message.doomMarks.length)
                writer.uint32(/* id 6, wireType 2 =*/50).int32s(message.doomMarks);
            if (message.hasTriggeredDoom != null && $Object.hasOwnProperty.call(message, "hasTriggeredDoom") && message.hasTriggeredDoom !== false)
                writer.uint32(/* id 7, wireType 0 =*/56).bool(message.hasTriggeredDoom);
            if (message.doomMarkCumDamage != null && $Object.hasOwnProperty.call(message, "doomMarkCumDamage"))
                for (let keys = $Object.keys(message.doomMarkCumDamage), i = 0; i < keys.length; ++i)
                    writer.uint32(/* id 8, wireType 2 =*/66).fork().uint32(/* id 1, wireType 2 =*/10).string(keys[i]).uint32(/* id 2, wireType 0 =*/16).int64(message.doomMarkCumDamage[keys[i]]).ldelim();
            if (message.silverStormRemaining != null && $Object.hasOwnProperty.call(message, "silverStormRemaining") && message.silverStormRemaining !== 0)
                writer.uint32(/* id 9, wireType 0 =*/72).int32(message.silverStormRemaining);
            if (message.silverStormEndsAt != null && $Object.hasOwnProperty.call(message, "silverStormEndsAt") && (typeof message.silverStormEndsAt === "object" ? message.silverStormEndsAt.low || message.silverStormEndsAt.high : message.silverStormEndsAt !== 0))
                writer.uint32(/* id 10, wireType 0 =*/80).int64(message.silverStormEndsAt);
            if (message.silverStormActive != null && $Object.hasOwnProperty.call(message, "silverStormActive") && message.silverStormActive !== false)
                writer.uint32(/* id 11, wireType 0 =*/88).bool(message.silverStormActive);
            if (message.autoStrikeTargetPart != null && $Object.hasOwnProperty.call(message, "autoStrikeTargetPart") && message.autoStrikeTargetPart !== "")
                writer.uint32(/* id 12, wireType 2 =*/98).string(message.autoStrikeTargetPart);
            if (message.autoStrikeComboCount != null && $Object.hasOwnProperty.call(message, "autoStrikeComboCount") && (typeof message.autoStrikeComboCount === "object" ? message.autoStrikeComboCount.low || message.autoStrikeComboCount.high : message.autoStrikeComboCount !== 0))
                writer.uint32(/* id 13, wireType 0 =*/104).int64(message.autoStrikeComboCount);
            if (message.autoStrikeExpiresAt != null && $Object.hasOwnProperty.call(message, "autoStrikeExpiresAt") && (typeof message.autoStrikeExpiresAt === "object" ? message.autoStrikeExpiresAt.low || message.autoStrikeExpiresAt.high : message.autoStrikeExpiresAt !== 0))
                writer.uint32(/* id 14, wireType 0 =*/112).int64(message.autoStrikeExpiresAt);
            if (message.lastFinalCutAt != null && $Object.hasOwnProperty.call(message, "lastFinalCutAt") && (typeof message.lastFinalCutAt === "object" ? message.lastFinalCutAt.low || message.lastFinalCutAt.high : message.lastFinalCutAt !== 0))
                writer.uint32(/* id 15, wireType 0 =*/120).int64(message.lastFinalCutAt);
            if (message.judgmentDayUsed != null && $Object.hasOwnProperty.call(message, "judgmentDayUsed"))
                for (let keys = $Object.keys(message.judgmentDayUsed), i = 0; i < keys.length; ++i)
                    writer.uint32(/* id 16, wireType 2 =*/130).fork().uint32(/* id 1, wireType 2 =*/10).string(keys[i]).uint32(/* id 2, wireType 0 =*/16).int64(message.judgmentDayUsed[keys[i]]).ldelim();
            if (message.judgmentDayCooldownSec != null && $Object.hasOwnProperty.call(message, "judgmentDayCooldownSec") && (typeof message.judgmentDayCooldownSec === "object" ? message.judgmentDayCooldownSec.low || message.judgmentDayCooldownSec.high : message.judgmentDayCooldownSec !== 0))
                writer.uint32(/* id 17, wireType 0 =*/136).int64(message.judgmentDayCooldownSec);
            if (message.partHeavyClickCount != null && $Object.hasOwnProperty.call(message, "partHeavyClickCount"))
                for (let keys = $Object.keys(message.partHeavyClickCount), i = 0; i < keys.length; ++i)
                    writer.uint32(/* id 18, wireType 2 =*/146).fork().uint32(/* id 1, wireType 2 =*/10).string(keys[i]).uint32(/* id 2, wireType 0 =*/16).int64(message.partHeavyClickCount[keys[i]]).ldelim();
            if (message.partJudgmentDayCount != null && $Object.hasOwnProperty.call(message, "partJudgmentDayCount"))
                for (let keys = $Object.keys(message.partJudgmentDayCount), i = 0; i < keys.length; ++i)
                    writer.uint32(/* id 19, wireType 2 =*/154).fork().uint32(/* id 1, wireType 2 =*/10).string(keys[i]).uint32(/* id 2, wireType 0 =*/16).int64(message.partJudgmentDayCount[keys[i]]).ldelim();
            if (message.partRetainedClicks != null && $Object.hasOwnProperty.call(message, "partRetainedClicks"))
                for (let keys = $Object.keys(message.partRetainedClicks), i = 0; i < keys.length; ++i)
                    writer.uint32(/* id 20, wireType 2 =*/162).fork().uint32(/* id 1, wireType 2 =*/10).string(keys[i]).uint32(/* id 2, wireType 0 =*/16).int64(message.partRetainedClicks[keys[i]]).ldelim();
            if (message.partStormComboCount != null && $Object.hasOwnProperty.call(message, "partStormComboCount"))
                for (let keys = $Object.keys(message.partStormComboCount), i = 0; i < keys.length; ++i)
                    writer.uint32(/* id 21, wireType 2 =*/170).fork().uint32(/* id 1, wireType 2 =*/10).string(keys[i]).uint32(/* id 2, wireType 0 =*/16).int64(message.partStormComboCount[keys[i]]).ldelim();
            if (message.skinnerParts != null && $Object.hasOwnProperty.call(message, "skinnerParts"))
                for (let keys = $Object.keys(message.skinnerParts), i = 0; i < keys.length; ++i)
                    writer.uint32(/* id 22, wireType 2 =*/178).fork().uint32(/* id 1, wireType 2 =*/10).string(keys[i]).uint32(/* id 2, wireType 0 =*/16).int64(message.skinnerParts[keys[i]]).ldelim();
            if (message.skinnerDurationByPart != null && $Object.hasOwnProperty.call(message, "skinnerDurationByPart"))
                for (let keys = $Object.keys(message.skinnerDurationByPart), i = 0; i < keys.length; ++i)
                    writer.uint32(/* id 23, wireType 2 =*/186).fork().uint32(/* id 1, wireType 2 =*/10).string(keys[i]).uint32(/* id 2, wireType 0 =*/16).int64(message.skinnerDurationByPart[keys[i]]).ldelim();
            if (message.skinnerCooldownEndsAt != null && $Object.hasOwnProperty.call(message, "skinnerCooldownEndsAt") && (typeof message.skinnerCooldownEndsAt === "object" ? message.skinnerCooldownEndsAt.low || message.skinnerCooldownEndsAt.high : message.skinnerCooldownEndsAt !== 0))
                writer.uint32(/* id 24, wireType 0 =*/192).int64(message.skinnerCooldownEndsAt);
            if (message.skinnerCooldownDuration != null && $Object.hasOwnProperty.call(message, "skinnerCooldownDuration") && (typeof message.skinnerCooldownDuration === "object" ? message.skinnerCooldownDuration.low || message.skinnerCooldownDuration.high : message.skinnerCooldownDuration !== 0))
                writer.uint32(/* id 25, wireType 0 =*/200).int64(message.skinnerCooldownDuration);
            if (message.normalTriggerCount != null && $Object.hasOwnProperty.call(message, "normalTriggerCount") && (typeof message.normalTriggerCount === "object" ? message.normalTriggerCount.low || message.normalTriggerCount.high : message.normalTriggerCount !== 0))
                writer.uint32(/* id 26, wireType 0 =*/208).int64(message.normalTriggerCount);
            if (message.armorTriggerCount != null && $Object.hasOwnProperty.call(message, "armorTriggerCount") && (typeof message.armorTriggerCount === "object" ? message.armorTriggerCount.low || message.armorTriggerCount.high : message.armorTriggerCount !== 0))
                writer.uint32(/* id 27, wireType 0 =*/216).int64(message.armorTriggerCount);
            if (message.judgmentDayTriggerCount != null && $Object.hasOwnProperty.call(message, "judgmentDayTriggerCount") && (typeof message.judgmentDayTriggerCount === "object" ? message.judgmentDayTriggerCount.low || message.judgmentDayTriggerCount.high : message.judgmentDayTriggerCount !== 0))
                writer.uint32(/* id 28, wireType 0 =*/224).int64(message.judgmentDayTriggerCount);
            if (message.autoStrikeTriggerCount != null && $Object.hasOwnProperty.call(message, "autoStrikeTriggerCount") && (typeof message.autoStrikeTriggerCount === "object" ? message.autoStrikeTriggerCount.low || message.autoStrikeTriggerCount.high : message.autoStrikeTriggerCount !== 0))
                writer.uint32(/* id 29, wireType 0 =*/232).int64(message.autoStrikeTriggerCount);
            if (message.autoStrikeWindowSec != null && $Object.hasOwnProperty.call(message, "autoStrikeWindowSec") && (typeof message.autoStrikeWindowSec === "object" ? message.autoStrikeWindowSec.low || message.autoStrikeWindowSec.high : message.autoStrikeWindowSec !== 0))
                writer.uint32(/* id 30, wireType 0 =*/240).int64(message.autoStrikeWindowSec);
            if (message.magicEchoTargetPart != null && $Object.hasOwnProperty.call(message, "magicEchoTargetPart") && message.magicEchoTargetPart !== "")
                writer.uint32(/* id 31, wireType 2 =*/250).string(message.magicEchoTargetPart);
            if (message.magicEchoStacks != null && $Object.hasOwnProperty.call(message, "magicEchoStacks") && (typeof message.magicEchoStacks === "object" ? message.magicEchoStacks.low || message.magicEchoStacks.high : message.magicEchoStacks !== 0))
                writer.uint32(/* id 32, wireType 0 =*/256).int64(message.magicEchoStacks);
            if (message.magicEchoExpiresAt != null && $Object.hasOwnProperty.call(message, "magicEchoExpiresAt") && (typeof message.magicEchoExpiresAt === "object" ? message.magicEchoExpiresAt.low || message.magicEchoExpiresAt.high : message.magicEchoExpiresAt !== 0))
                writer.uint32(/* id 33, wireType 0 =*/264).int64(message.magicEchoExpiresAt);
            if (message.magicEchoCooldownEndsAt != null && $Object.hasOwnProperty.call(message, "magicEchoCooldownEndsAt") && (typeof message.magicEchoCooldownEndsAt === "object" ? message.magicEchoCooldownEndsAt.low || message.magicEchoCooldownEndsAt.high : message.magicEchoCooldownEndsAt !== 0))
                writer.uint32(/* id 34, wireType 0 =*/272).int64(message.magicEchoCooldownEndsAt);
            if (message.magicEchoWindowSec != null && $Object.hasOwnProperty.call(message, "magicEchoWindowSec") && (typeof message.magicEchoWindowSec === "object" ? message.magicEchoWindowSec.low || message.magicEchoWindowSec.high : message.magicEchoWindowSec !== 0))
                writer.uint32(/* id 35, wireType 0 =*/280).int64(message.magicEchoWindowSec);
            if (message.magicEchoRequiredHits != null && $Object.hasOwnProperty.call(message, "magicEchoRequiredHits") && (typeof message.magicEchoRequiredHits === "object" ? message.magicEchoRequiredHits.low || message.magicEchoRequiredHits.high : message.magicEchoRequiredHits !== 0))
                writer.uint32(/* id 36, wireType 0 =*/288).int64(message.magicEchoRequiredHits);
            if (message.magicEchoCooldownSec != null && $Object.hasOwnProperty.call(message, "magicEchoCooldownSec") && (typeof message.magicEchoCooldownSec === "object" ? message.magicEchoCooldownSec.low || message.magicEchoCooldownSec.high : message.magicEchoCooldownSec !== 0))
                writer.uint32(/* id 37, wireType 0 =*/296).int64(message.magicEchoCooldownSec);
            if (message.magicUltimateTrigger != null && $Object.hasOwnProperty.call(message, "magicUltimateTrigger") && (typeof message.magicUltimateTrigger === "object" ? message.magicUltimateTrigger.low || message.magicUltimateTrigger.high : message.magicUltimateTrigger !== 0))
                writer.uint32(/* id 38, wireType 0 =*/304).int64(message.magicUltimateTrigger);
            if (message.magicUltimateCooldown != null && $Object.hasOwnProperty.call(message, "magicUltimateCooldown") && (typeof message.magicUltimateCooldown === "object" ? message.magicUltimateCooldown.low || message.magicUltimateCooldown.high : message.magicUltimateCooldown !== 0))
                writer.uint32(/* id 39, wireType 0 =*/312).int64(message.magicUltimateCooldown);
            if (message.magicUltimateCooldownAt != null && $Object.hasOwnProperty.call(message, "magicUltimateCooldownAt") && (typeof message.magicUltimateCooldownAt === "object" ? message.magicUltimateCooldownAt.low || message.magicUltimateCooldownAt.high : message.magicUltimateCooldownAt !== 0))
                writer.uint32(/* id 40, wireType 0 =*/320).int64(message.magicUltimateCooldownAt);
            if (message.partMagicTriggerCount != null && $Object.hasOwnProperty.call(message, "partMagicTriggerCount"))
                for (let keys = $Object.keys(message.partMagicTriggerCount), i = 0; i < keys.length; ++i)
                    writer.uint32(/* id 41, wireType 2 =*/330).fork().uint32(/* id 1, wireType 2 =*/10).string(keys[i]).uint32(/* id 2, wireType 0 =*/16).int64(message.partMagicTriggerCount[keys[i]]).ldelim();
            if (message.$unknowns != null && $Object.hasOwnProperty.call(message, "$unknowns"))
                for (let i = 0; i < message.$unknowns.length; ++i)
                    writer.raw(message.$unknowns[i]);
            return writer;
        };

        /**
         * Encodes the specified TalentCombatState message, length delimited. Does not implicitly {@link realtime.TalentCombatState.verify|verify} messages.
         * @function encodeDelimited
         * @memberof realtime.TalentCombatState
         * @static
         * @param {realtime.TalentCombatState.$Properties} message TalentCombatState message or plain object to encode
         * @param {$protobuf.Writer} [writer] Writer to encode to
         * @returns {$protobuf.Writer} Writer
         */
        TalentCombatState.encodeDelimited = function(message, writer) {
            return this.encode(message, (writer || $Writer.create()).fork()).ldelim();
        };

        /**
         * Decodes a TalentCombatState message from the specified reader or buffer.
         * @function decode
         * @memberof realtime.TalentCombatState
         * @static
         * @param {$protobuf.Reader|Uint8Array} reader Reader or buffer to decode from
         * @param {number} [length] Message length if known beforehand
         * @returns {realtime.TalentCombatState & realtime.TalentCombatState.$Shape} TalentCombatState
         * @throws {Error} If the payload is not a reader or valid buffer
         * @throws {$protobuf.util.ProtocolError} If required fields are missing
         */
        TalentCombatState.decode = function (reader, length, _end, _depth, _target) {
            if (!(reader instanceof $Reader))
                reader = $Reader.create(reader);
            if (_depth === $undefined)
                _depth = 0;
            if (_depth > $Reader.recursionLimit)
                throw $Error("max depth exceeded");
            let end, message, key, value;
            if (length === $undefined)
                end = reader.len;
            else {
                end = reader.pos + length;
                if (end > reader.len)
                    throw $RangeError("index out of range");
                length = reader.len;
                reader.len = end;
            }
            message = _target || new $root.realtime.TalentCombatState();
            while (reader.pos < end) {
                let start = reader.pos;
                let tag = reader.tag();
                if (tag === _end) {
                    _end = $undefined;
                    break;
                }
                let wireType = tag & 7;
                switch (tag >>>= 3) {
                case 1: {
                        if (wireType !== 0)
                            break;
                        if (value = reader.int32())
                            message.omenStacks = value;
                        else
                            delete message.omenStacks;
                        continue;
                    }
                case 2: {
                        if (wireType !== 2)
                            break;
                        if (message.bleeds === $util.emptyObject)
                            message.bleeds = {};
                        let end2 = reader.size() + reader.pos;
                        if (end2 > reader.len)
                            throw $RangeError("index out of range");
                        reader.len = end2;
                        key = "";
                        value = null;
                        while (reader.pos < end2) {
                            let tag2 = reader.tag();
                            wireType = tag2 & 7;
                            switch (tag2 >>>= 3) {
                            case 1:
                                if (wireType !== 2)
                                    break;
                                key = reader.stringVerify();
                                continue;
                            case 2:
                                if (wireType !== 2)
                                    break;
                                value = $root.realtime.TalentBleedState.decode(reader, reader.size(), $undefined, _depth + 1, value);
                                continue;
                            }
                            reader.skipType(wireType, _depth, tag2);
                        }
                        if (reader.pos !== end2)
                            throw $RangeError("index out of range");
                        reader.len = end;
                        if (key === "__proto__")
                            $util.makeProp(message.bleeds, key);
                        message.bleeds[key] = value || new $root.realtime.TalentBleedState();
                        continue;
                    }
                case 3: {
                        if (wireType === 2) {
                            if (!(message.collapseParts && message.collapseParts.length))
                                message.collapseParts = [];
                            reader.int32s(message.collapseParts);
                            continue;
                        }
                        if (wireType !== 0)
                            break;
                        if (!(message.collapseParts && message.collapseParts.length))
                            message.collapseParts = [];
                        message.collapseParts.push(reader.int32());
                        continue;
                    }
                case 4: {
                        if (wireType !== 0)
                            break;
                        if (typeof (value = reader.int64()) === "object" ? value.low || value.high : value !== 0)
                            message.collapseEndsAt = value;
                        else
                            delete message.collapseEndsAt;
                        continue;
                    }
                case 5: {
                        if (wireType !== 0)
                            break;
                        if (typeof (value = reader.int64()) === "object" ? value.low || value.high : value !== 0)
                            message.collapseDuration = value;
                        else
                            delete message.collapseDuration;
                        continue;
                    }
                case 6: {
                        if (wireType === 2) {
                            if (!(message.doomMarks && message.doomMarks.length))
                                message.doomMarks = [];
                            reader.int32s(message.doomMarks);
                            continue;
                        }
                        if (wireType !== 0)
                            break;
                        if (!(message.doomMarks && message.doomMarks.length))
                            message.doomMarks = [];
                        message.doomMarks.push(reader.int32());
                        continue;
                    }
                case 7: {
                        if (wireType !== 0)
                            break;
                        if (value = reader.bool())
                            message.hasTriggeredDoom = value;
                        else
                            delete message.hasTriggeredDoom;
                        continue;
                    }
                case 8: {
                        if (wireType !== 2)
                            break;
                        if (message.doomMarkCumDamage === $util.emptyObject)
                            message.doomMarkCumDamage = {};
                        let end2 = reader.size() + reader.pos;
                        if (end2 > reader.len)
                            throw $RangeError("index out of range");
                        reader.len = end2;
                        key = "";
                        value = $util.Long ? $util.Long.fromNumber(0, false) : 0;
                        while (reader.pos < end2) {
                            let tag2 = reader.tag();
                            wireType = tag2 & 7;
                            switch (tag2 >>>= 3) {
                            case 1:
                                if (wireType !== 2)
                                    break;
                                key = reader.stringVerify();
                                continue;
                            case 2:
                                if (wireType !== 0)
                                    break;
                                value = reader.int64();
                                continue;
                            }
                            reader.skipType(wireType, _depth, tag2);
                        }
                        if (reader.pos !== end2)
                            throw $RangeError("index out of range");
                        reader.len = end;
                        if (key === "__proto__")
                            $util.makeProp(message.doomMarkCumDamage, key);
                        message.doomMarkCumDamage[key] = value;
                        continue;
                    }
                case 9: {
                        if (wireType !== 0)
                            break;
                        if (value = reader.int32())
                            message.silverStormRemaining = value;
                        else
                            delete message.silverStormRemaining;
                        continue;
                    }
                case 10: {
                        if (wireType !== 0)
                            break;
                        if (typeof (value = reader.int64()) === "object" ? value.low || value.high : value !== 0)
                            message.silverStormEndsAt = value;
                        else
                            delete message.silverStormEndsAt;
                        continue;
                    }
                case 11: {
                        if (wireType !== 0)
                            break;
                        if (value = reader.bool())
                            message.silverStormActive = value;
                        else
                            delete message.silverStormActive;
                        continue;
                    }
                case 12: {
                        if (wireType !== 2)
                            break;
                        if ((value = reader.stringVerify()).length)
                            message.autoStrikeTargetPart = value;
                        else
                            delete message.autoStrikeTargetPart;
                        continue;
                    }
                case 13: {
                        if (wireType !== 0)
                            break;
                        if (typeof (value = reader.int64()) === "object" ? value.low || value.high : value !== 0)
                            message.autoStrikeComboCount = value;
                        else
                            delete message.autoStrikeComboCount;
                        continue;
                    }
                case 14: {
                        if (wireType !== 0)
                            break;
                        if (typeof (value = reader.int64()) === "object" ? value.low || value.high : value !== 0)
                            message.autoStrikeExpiresAt = value;
                        else
                            delete message.autoStrikeExpiresAt;
                        continue;
                    }
                case 15: {
                        if (wireType !== 0)
                            break;
                        if (typeof (value = reader.int64()) === "object" ? value.low || value.high : value !== 0)
                            message.lastFinalCutAt = value;
                        else
                            delete message.lastFinalCutAt;
                        continue;
                    }
                case 16: {
                        if (wireType !== 2)
                            break;
                        if (message.judgmentDayUsed === $util.emptyObject)
                            message.judgmentDayUsed = {};
                        let end2 = reader.size() + reader.pos;
                        if (end2 > reader.len)
                            throw $RangeError("index out of range");
                        reader.len = end2;
                        key = "";
                        value = $util.Long ? $util.Long.fromNumber(0, false) : 0;
                        while (reader.pos < end2) {
                            let tag2 = reader.tag();
                            wireType = tag2 & 7;
                            switch (tag2 >>>= 3) {
                            case 1:
                                if (wireType !== 2)
                                    break;
                                key = reader.stringVerify();
                                continue;
                            case 2:
                                if (wireType !== 0)
                                    break;
                                value = reader.int64();
                                continue;
                            }
                            reader.skipType(wireType, _depth, tag2);
                        }
                        if (reader.pos !== end2)
                            throw $RangeError("index out of range");
                        reader.len = end;
                        if (key === "__proto__")
                            $util.makeProp(message.judgmentDayUsed, key);
                        message.judgmentDayUsed[key] = value;
                        continue;
                    }
                case 17: {
                        if (wireType !== 0)
                            break;
                        if (typeof (value = reader.int64()) === "object" ? value.low || value.high : value !== 0)
                            message.judgmentDayCooldownSec = value;
                        else
                            delete message.judgmentDayCooldownSec;
                        continue;
                    }
                case 18: {
                        if (wireType !== 2)
                            break;
                        if (message.partHeavyClickCount === $util.emptyObject)
                            message.partHeavyClickCount = {};
                        let end2 = reader.size() + reader.pos;
                        if (end2 > reader.len)
                            throw $RangeError("index out of range");
                        reader.len = end2;
                        key = "";
                        value = $util.Long ? $util.Long.fromNumber(0, false) : 0;
                        while (reader.pos < end2) {
                            let tag2 = reader.tag();
                            wireType = tag2 & 7;
                            switch (tag2 >>>= 3) {
                            case 1:
                                if (wireType !== 2)
                                    break;
                                key = reader.stringVerify();
                                continue;
                            case 2:
                                if (wireType !== 0)
                                    break;
                                value = reader.int64();
                                continue;
                            }
                            reader.skipType(wireType, _depth, tag2);
                        }
                        if (reader.pos !== end2)
                            throw $RangeError("index out of range");
                        reader.len = end;
                        if (key === "__proto__")
                            $util.makeProp(message.partHeavyClickCount, key);
                        message.partHeavyClickCount[key] = value;
                        continue;
                    }
                case 19: {
                        if (wireType !== 2)
                            break;
                        if (message.partJudgmentDayCount === $util.emptyObject)
                            message.partJudgmentDayCount = {};
                        let end2 = reader.size() + reader.pos;
                        if (end2 > reader.len)
                            throw $RangeError("index out of range");
                        reader.len = end2;
                        key = "";
                        value = $util.Long ? $util.Long.fromNumber(0, false) : 0;
                        while (reader.pos < end2) {
                            let tag2 = reader.tag();
                            wireType = tag2 & 7;
                            switch (tag2 >>>= 3) {
                            case 1:
                                if (wireType !== 2)
                                    break;
                                key = reader.stringVerify();
                                continue;
                            case 2:
                                if (wireType !== 0)
                                    break;
                                value = reader.int64();
                                continue;
                            }
                            reader.skipType(wireType, _depth, tag2);
                        }
                        if (reader.pos !== end2)
                            throw $RangeError("index out of range");
                        reader.len = end;
                        if (key === "__proto__")
                            $util.makeProp(message.partJudgmentDayCount, key);
                        message.partJudgmentDayCount[key] = value;
                        continue;
                    }
                case 20: {
                        if (wireType !== 2)
                            break;
                        if (message.partRetainedClicks === $util.emptyObject)
                            message.partRetainedClicks = {};
                        let end2 = reader.size() + reader.pos;
                        if (end2 > reader.len)
                            throw $RangeError("index out of range");
                        reader.len = end2;
                        key = "";
                        value = $util.Long ? $util.Long.fromNumber(0, false) : 0;
                        while (reader.pos < end2) {
                            let tag2 = reader.tag();
                            wireType = tag2 & 7;
                            switch (tag2 >>>= 3) {
                            case 1:
                                if (wireType !== 2)
                                    break;
                                key = reader.stringVerify();
                                continue;
                            case 2:
                                if (wireType !== 0)
                                    break;
                                value = reader.int64();
                                continue;
                            }
                            reader.skipType(wireType, _depth, tag2);
                        }
                        if (reader.pos !== end2)
                            throw $RangeError("index out of range");
                        reader.len = end;
                        if (key === "__proto__")
                            $util.makeProp(message.partRetainedClicks, key);
                        message.partRetainedClicks[key] = value;
                        continue;
                    }
                case 21: {
                        if (wireType !== 2)
                            break;
                        if (message.partStormComboCount === $util.emptyObject)
                            message.partStormComboCount = {};
                        let end2 = reader.size() + reader.pos;
                        if (end2 > reader.len)
                            throw $RangeError("index out of range");
                        reader.len = end2;
                        key = "";
                        value = $util.Long ? $util.Long.fromNumber(0, false) : 0;
                        while (reader.pos < end2) {
                            let tag2 = reader.tag();
                            wireType = tag2 & 7;
                            switch (tag2 >>>= 3) {
                            case 1:
                                if (wireType !== 2)
                                    break;
                                key = reader.stringVerify();
                                continue;
                            case 2:
                                if (wireType !== 0)
                                    break;
                                value = reader.int64();
                                continue;
                            }
                            reader.skipType(wireType, _depth, tag2);
                        }
                        if (reader.pos !== end2)
                            throw $RangeError("index out of range");
                        reader.len = end;
                        if (key === "__proto__")
                            $util.makeProp(message.partStormComboCount, key);
                        message.partStormComboCount[key] = value;
                        continue;
                    }
                case 22: {
                        if (wireType !== 2)
                            break;
                        if (message.skinnerParts === $util.emptyObject)
                            message.skinnerParts = {};
                        let end2 = reader.size() + reader.pos;
                        if (end2 > reader.len)
                            throw $RangeError("index out of range");
                        reader.len = end2;
                        key = "";
                        value = $util.Long ? $util.Long.fromNumber(0, false) : 0;
                        while (reader.pos < end2) {
                            let tag2 = reader.tag();
                            wireType = tag2 & 7;
                            switch (tag2 >>>= 3) {
                            case 1:
                                if (wireType !== 2)
                                    break;
                                key = reader.stringVerify();
                                continue;
                            case 2:
                                if (wireType !== 0)
                                    break;
                                value = reader.int64();
                                continue;
                            }
                            reader.skipType(wireType, _depth, tag2);
                        }
                        if (reader.pos !== end2)
                            throw $RangeError("index out of range");
                        reader.len = end;
                        if (key === "__proto__")
                            $util.makeProp(message.skinnerParts, key);
                        message.skinnerParts[key] = value;
                        continue;
                    }
                case 23: {
                        if (wireType !== 2)
                            break;
                        if (message.skinnerDurationByPart === $util.emptyObject)
                            message.skinnerDurationByPart = {};
                        let end2 = reader.size() + reader.pos;
                        if (end2 > reader.len)
                            throw $RangeError("index out of range");
                        reader.len = end2;
                        key = "";
                        value = $util.Long ? $util.Long.fromNumber(0, false) : 0;
                        while (reader.pos < end2) {
                            let tag2 = reader.tag();
                            wireType = tag2 & 7;
                            switch (tag2 >>>= 3) {
                            case 1:
                                if (wireType !== 2)
                                    break;
                                key = reader.stringVerify();
                                continue;
                            case 2:
                                if (wireType !== 0)
                                    break;
                                value = reader.int64();
                                continue;
                            }
                            reader.skipType(wireType, _depth, tag2);
                        }
                        if (reader.pos !== end2)
                            throw $RangeError("index out of range");
                        reader.len = end;
                        if (key === "__proto__")
                            $util.makeProp(message.skinnerDurationByPart, key);
                        message.skinnerDurationByPart[key] = value;
                        continue;
                    }
                case 24: {
                        if (wireType !== 0)
                            break;
                        if (typeof (value = reader.int64()) === "object" ? value.low || value.high : value !== 0)
                            message.skinnerCooldownEndsAt = value;
                        else
                            delete message.skinnerCooldownEndsAt;
                        continue;
                    }
                case 25: {
                        if (wireType !== 0)
                            break;
                        if (typeof (value = reader.int64()) === "object" ? value.low || value.high : value !== 0)
                            message.skinnerCooldownDuration = value;
                        else
                            delete message.skinnerCooldownDuration;
                        continue;
                    }
                case 26: {
                        if (wireType !== 0)
                            break;
                        if (typeof (value = reader.int64()) === "object" ? value.low || value.high : value !== 0)
                            message.normalTriggerCount = value;
                        else
                            delete message.normalTriggerCount;
                        continue;
                    }
                case 27: {
                        if (wireType !== 0)
                            break;
                        if (typeof (value = reader.int64()) === "object" ? value.low || value.high : value !== 0)
                            message.armorTriggerCount = value;
                        else
                            delete message.armorTriggerCount;
                        continue;
                    }
                case 28: {
                        if (wireType !== 0)
                            break;
                        if (typeof (value = reader.int64()) === "object" ? value.low || value.high : value !== 0)
                            message.judgmentDayTriggerCount = value;
                        else
                            delete message.judgmentDayTriggerCount;
                        continue;
                    }
                case 29: {
                        if (wireType !== 0)
                            break;
                        if (typeof (value = reader.int64()) === "object" ? value.low || value.high : value !== 0)
                            message.autoStrikeTriggerCount = value;
                        else
                            delete message.autoStrikeTriggerCount;
                        continue;
                    }
                case 30: {
                        if (wireType !== 0)
                            break;
                        if (typeof (value = reader.int64()) === "object" ? value.low || value.high : value !== 0)
                            message.autoStrikeWindowSec = value;
                        else
                            delete message.autoStrikeWindowSec;
                        continue;
                    }
                case 31: {
                        if (wireType !== 2)
                            break;
                        if ((value = reader.stringVerify()).length)
                            message.magicEchoTargetPart = value;
                        else
                            delete message.magicEchoTargetPart;
                        continue;
                    }
                case 32: {
                        if (wireType !== 0)
                            break;
                        if (typeof (value = reader.int64()) === "object" ? value.low || value.high : value !== 0)
                            message.magicEchoStacks = value;
                        else
                            delete message.magicEchoStacks;
                        continue;
                    }
                case 33: {
                        if (wireType !== 0)
                            break;
                        if (typeof (value = reader.int64()) === "object" ? value.low || value.high : value !== 0)
                            message.magicEchoExpiresAt = value;
                        else
                            delete message.magicEchoExpiresAt;
                        continue;
                    }
                case 34: {
                        if (wireType !== 0)
                            break;
                        if (typeof (value = reader.int64()) === "object" ? value.low || value.high : value !== 0)
                            message.magicEchoCooldownEndsAt = value;
                        else
                            delete message.magicEchoCooldownEndsAt;
                        continue;
                    }
                case 35: {
                        if (wireType !== 0)
                            break;
                        if (typeof (value = reader.int64()) === "object" ? value.low || value.high : value !== 0)
                            message.magicEchoWindowSec = value;
                        else
                            delete message.magicEchoWindowSec;
                        continue;
                    }
                case 36: {
                        if (wireType !== 0)
                            break;
                        if (typeof (value = reader.int64()) === "object" ? value.low || value.high : value !== 0)
                            message.magicEchoRequiredHits = value;
                        else
                            delete message.magicEchoRequiredHits;
                        continue;
                    }
                case 37: {
                        if (wireType !== 0)
                            break;
                        if (typeof (value = reader.int64()) === "object" ? value.low || value.high : value !== 0)
                            message.magicEchoCooldownSec = value;
                        else
                            delete message.magicEchoCooldownSec;
                        continue;
                    }
                case 38: {
                        if (wireType !== 0)
                            break;
                        if (typeof (value = reader.int64()) === "object" ? value.low || value.high : value !== 0)
                            message.magicUltimateTrigger = value;
                        else
                            delete message.magicUltimateTrigger;
                        continue;
                    }
                case 39: {
                        if (wireType !== 0)
                            break;
                        if (typeof (value = reader.int64()) === "object" ? value.low || value.high : value !== 0)
                            message.magicUltimateCooldown = value;
                        else
                            delete message.magicUltimateCooldown;
                        continue;
                    }
                case 40: {
                        if (wireType !== 0)
                            break;
                        if (typeof (value = reader.int64()) === "object" ? value.low || value.high : value !== 0)
                            message.magicUltimateCooldownAt = value;
                        else
                            delete message.magicUltimateCooldownAt;
                        continue;
                    }
                case 41: {
                        if (wireType !== 2)
                            break;
                        if (message.partMagicTriggerCount === $util.emptyObject)
                            message.partMagicTriggerCount = {};
                        let end2 = reader.size() + reader.pos;
                        if (end2 > reader.len)
                            throw $RangeError("index out of range");
                        reader.len = end2;
                        key = "";
                        value = $util.Long ? $util.Long.fromNumber(0, false) : 0;
                        while (reader.pos < end2) {
                            let tag2 = reader.tag();
                            wireType = tag2 & 7;
                            switch (tag2 >>>= 3) {
                            case 1:
                                if (wireType !== 2)
                                    break;
                                key = reader.stringVerify();
                                continue;
                            case 2:
                                if (wireType !== 0)
                                    break;
                                value = reader.int64();
                                continue;
                            }
                            reader.skipType(wireType, _depth, tag2);
                        }
                        if (reader.pos !== end2)
                            throw $RangeError("index out of range");
                        reader.len = end;
                        if (key === "__proto__")
                            $util.makeProp(message.partMagicTriggerCount, key);
                        message.partMagicTriggerCount[key] = value;
                        continue;
                    }
                }
                reader.skipType(wireType, _depth, tag);
                if (!reader.discardUnknown) {
                    $util.makeProp(message, "$unknowns", false);
                    (message.$unknowns || (message.$unknowns = [])).push(reader.raw(start, reader.pos));
                }
            }
            if (length !== $undefined) {
                if (reader.pos !== end)
                    throw $RangeError("index out of range");
                reader.len = length;
            }
            if (_end !== $undefined)
                throw $Error("missing end group");
            return message;
        };

        /**
         * Decodes a TalentCombatState message from the specified reader or buffer, length delimited.
         * @function decodeDelimited
         * @memberof realtime.TalentCombatState
         * @static
         * @param {$protobuf.Reader|Uint8Array} reader Reader or buffer to decode from
         * @returns {realtime.TalentCombatState & realtime.TalentCombatState.$Shape} TalentCombatState
         * @throws {Error} If the payload is not a reader or valid buffer
         * @throws {$protobuf.util.ProtocolError} If required fields are missing
         */
        TalentCombatState.decodeDelimited = function(reader) {
            if (!(reader instanceof $Reader))
                reader = new $Reader(reader);
            return this.decode(reader, reader.size());
        };

        /**
         * Verifies a TalentCombatState message.
         * @function verify
         * @memberof realtime.TalentCombatState
         * @static
         * @param {Object.<string,*>} message Plain object to verify
         * @returns {string|null} `null` if valid, otherwise the reason why it is not
         */
        TalentCombatState.verify = function (message, _depth) {
            if (typeof message !== "object" || message === null)
                return "object expected";
            if (_depth === $undefined)
                _depth = 0;
            if (_depth > $util.recursionLimit)
                return "max depth exceeded";
            if (message.omenStacks != null && $Object.hasOwnProperty.call(message, "omenStacks"))
                if (!$util.isInteger(message.omenStacks))
                    return "omenStacks: integer expected";
            if (message.bleeds != null && $Object.hasOwnProperty.call(message, "bleeds")) {
                if (!$util.isObject(message.bleeds))
                    return "bleeds: object expected";
                let key = $Object.keys(message.bleeds);
                for (let i = 0; i < key.length; ++i) {
                    let error = $root.realtime.TalentBleedState.verify(message.bleeds[key[i]], _depth + 1);
                    if (error)
                        return "bleeds." + error;
                }
            }
            if (message.collapseParts != null && $Object.hasOwnProperty.call(message, "collapseParts")) {
                if (!$Array.isArray(message.collapseParts))
                    return "collapseParts: array expected";
                for (let i = 0; i < message.collapseParts.length; ++i)
                    if (!$util.isInteger(message.collapseParts[i]))
                        return "collapseParts: integer[] expected";
            }
            if (message.collapseEndsAt != null && $Object.hasOwnProperty.call(message, "collapseEndsAt"))
                if (!$util.isInteger(message.collapseEndsAt) && !(message.collapseEndsAt && $util.isInteger(message.collapseEndsAt.low) && $util.isInteger(message.collapseEndsAt.high)))
                    return "collapseEndsAt: integer|Long expected";
            if (message.collapseDuration != null && $Object.hasOwnProperty.call(message, "collapseDuration"))
                if (!$util.isInteger(message.collapseDuration) && !(message.collapseDuration && $util.isInteger(message.collapseDuration.low) && $util.isInteger(message.collapseDuration.high)))
                    return "collapseDuration: integer|Long expected";
            if (message.doomMarks != null && $Object.hasOwnProperty.call(message, "doomMarks")) {
                if (!$Array.isArray(message.doomMarks))
                    return "doomMarks: array expected";
                for (let i = 0; i < message.doomMarks.length; ++i)
                    if (!$util.isInteger(message.doomMarks[i]))
                        return "doomMarks: integer[] expected";
            }
            if (message.hasTriggeredDoom != null && $Object.hasOwnProperty.call(message, "hasTriggeredDoom"))
                if (typeof message.hasTriggeredDoom !== "boolean")
                    return "hasTriggeredDoom: boolean expected";
            if (message.doomMarkCumDamage != null && $Object.hasOwnProperty.call(message, "doomMarkCumDamage")) {
                if (!$util.isObject(message.doomMarkCumDamage))
                    return "doomMarkCumDamage: object expected";
                let key = $Object.keys(message.doomMarkCumDamage);
                for (let i = 0; i < key.length; ++i)
                    if (!$util.isInteger(message.doomMarkCumDamage[key[i]]) && !(message.doomMarkCumDamage[key[i]] && $util.isInteger(message.doomMarkCumDamage[key[i]].low) && $util.isInteger(message.doomMarkCumDamage[key[i]].high)))
                        return "doomMarkCumDamage: integer|Long{k:string} expected";
            }
            if (message.silverStormRemaining != null && $Object.hasOwnProperty.call(message, "silverStormRemaining"))
                if (!$util.isInteger(message.silverStormRemaining))
                    return "silverStormRemaining: integer expected";
            if (message.silverStormEndsAt != null && $Object.hasOwnProperty.call(message, "silverStormEndsAt"))
                if (!$util.isInteger(message.silverStormEndsAt) && !(message.silverStormEndsAt && $util.isInteger(message.silverStormEndsAt.low) && $util.isInteger(message.silverStormEndsAt.high)))
                    return "silverStormEndsAt: integer|Long expected";
            if (message.silverStormActive != null && $Object.hasOwnProperty.call(message, "silverStormActive"))
                if (typeof message.silverStormActive !== "boolean")
                    return "silverStormActive: boolean expected";
            if (message.autoStrikeTargetPart != null && $Object.hasOwnProperty.call(message, "autoStrikeTargetPart"))
                if (!$util.isString(message.autoStrikeTargetPart))
                    return "autoStrikeTargetPart: string expected";
            if (message.autoStrikeComboCount != null && $Object.hasOwnProperty.call(message, "autoStrikeComboCount"))
                if (!$util.isInteger(message.autoStrikeComboCount) && !(message.autoStrikeComboCount && $util.isInteger(message.autoStrikeComboCount.low) && $util.isInteger(message.autoStrikeComboCount.high)))
                    return "autoStrikeComboCount: integer|Long expected";
            if (message.autoStrikeExpiresAt != null && $Object.hasOwnProperty.call(message, "autoStrikeExpiresAt"))
                if (!$util.isInteger(message.autoStrikeExpiresAt) && !(message.autoStrikeExpiresAt && $util.isInteger(message.autoStrikeExpiresAt.low) && $util.isInteger(message.autoStrikeExpiresAt.high)))
                    return "autoStrikeExpiresAt: integer|Long expected";
            if (message.lastFinalCutAt != null && $Object.hasOwnProperty.call(message, "lastFinalCutAt"))
                if (!$util.isInteger(message.lastFinalCutAt) && !(message.lastFinalCutAt && $util.isInteger(message.lastFinalCutAt.low) && $util.isInteger(message.lastFinalCutAt.high)))
                    return "lastFinalCutAt: integer|Long expected";
            if (message.judgmentDayUsed != null && $Object.hasOwnProperty.call(message, "judgmentDayUsed")) {
                if (!$util.isObject(message.judgmentDayUsed))
                    return "judgmentDayUsed: object expected";
                let key = $Object.keys(message.judgmentDayUsed);
                for (let i = 0; i < key.length; ++i)
                    if (!$util.isInteger(message.judgmentDayUsed[key[i]]) && !(message.judgmentDayUsed[key[i]] && $util.isInteger(message.judgmentDayUsed[key[i]].low) && $util.isInteger(message.judgmentDayUsed[key[i]].high)))
                        return "judgmentDayUsed: integer|Long{k:string} expected";
            }
            if (message.judgmentDayCooldownSec != null && $Object.hasOwnProperty.call(message, "judgmentDayCooldownSec"))
                if (!$util.isInteger(message.judgmentDayCooldownSec) && !(message.judgmentDayCooldownSec && $util.isInteger(message.judgmentDayCooldownSec.low) && $util.isInteger(message.judgmentDayCooldownSec.high)))
                    return "judgmentDayCooldownSec: integer|Long expected";
            if (message.partHeavyClickCount != null && $Object.hasOwnProperty.call(message, "partHeavyClickCount")) {
                if (!$util.isObject(message.partHeavyClickCount))
                    return "partHeavyClickCount: object expected";
                let key = $Object.keys(message.partHeavyClickCount);
                for (let i = 0; i < key.length; ++i)
                    if (!$util.isInteger(message.partHeavyClickCount[key[i]]) && !(message.partHeavyClickCount[key[i]] && $util.isInteger(message.partHeavyClickCount[key[i]].low) && $util.isInteger(message.partHeavyClickCount[key[i]].high)))
                        return "partHeavyClickCount: integer|Long{k:string} expected";
            }
            if (message.partJudgmentDayCount != null && $Object.hasOwnProperty.call(message, "partJudgmentDayCount")) {
                if (!$util.isObject(message.partJudgmentDayCount))
                    return "partJudgmentDayCount: object expected";
                let key = $Object.keys(message.partJudgmentDayCount);
                for (let i = 0; i < key.length; ++i)
                    if (!$util.isInteger(message.partJudgmentDayCount[key[i]]) && !(message.partJudgmentDayCount[key[i]] && $util.isInteger(message.partJudgmentDayCount[key[i]].low) && $util.isInteger(message.partJudgmentDayCount[key[i]].high)))
                        return "partJudgmentDayCount: integer|Long{k:string} expected";
            }
            if (message.partRetainedClicks != null && $Object.hasOwnProperty.call(message, "partRetainedClicks")) {
                if (!$util.isObject(message.partRetainedClicks))
                    return "partRetainedClicks: object expected";
                let key = $Object.keys(message.partRetainedClicks);
                for (let i = 0; i < key.length; ++i)
                    if (!$util.isInteger(message.partRetainedClicks[key[i]]) && !(message.partRetainedClicks[key[i]] && $util.isInteger(message.partRetainedClicks[key[i]].low) && $util.isInteger(message.partRetainedClicks[key[i]].high)))
                        return "partRetainedClicks: integer|Long{k:string} expected";
            }
            if (message.partStormComboCount != null && $Object.hasOwnProperty.call(message, "partStormComboCount")) {
                if (!$util.isObject(message.partStormComboCount))
                    return "partStormComboCount: object expected";
                let key = $Object.keys(message.partStormComboCount);
                for (let i = 0; i < key.length; ++i)
                    if (!$util.isInteger(message.partStormComboCount[key[i]]) && !(message.partStormComboCount[key[i]] && $util.isInteger(message.partStormComboCount[key[i]].low) && $util.isInteger(message.partStormComboCount[key[i]].high)))
                        return "partStormComboCount: integer|Long{k:string} expected";
            }
            if (message.skinnerParts != null && $Object.hasOwnProperty.call(message, "skinnerParts")) {
                if (!$util.isObject(message.skinnerParts))
                    return "skinnerParts: object expected";
                let key = $Object.keys(message.skinnerParts);
                for (let i = 0; i < key.length; ++i)
                    if (!$util.isInteger(message.skinnerParts[key[i]]) && !(message.skinnerParts[key[i]] && $util.isInteger(message.skinnerParts[key[i]].low) && $util.isInteger(message.skinnerParts[key[i]].high)))
                        return "skinnerParts: integer|Long{k:string} expected";
            }
            if (message.skinnerDurationByPart != null && $Object.hasOwnProperty.call(message, "skinnerDurationByPart")) {
                if (!$util.isObject(message.skinnerDurationByPart))
                    return "skinnerDurationByPart: object expected";
                let key = $Object.keys(message.skinnerDurationByPart);
                for (let i = 0; i < key.length; ++i)
                    if (!$util.isInteger(message.skinnerDurationByPart[key[i]]) && !(message.skinnerDurationByPart[key[i]] && $util.isInteger(message.skinnerDurationByPart[key[i]].low) && $util.isInteger(message.skinnerDurationByPart[key[i]].high)))
                        return "skinnerDurationByPart: integer|Long{k:string} expected";
            }
            if (message.skinnerCooldownEndsAt != null && $Object.hasOwnProperty.call(message, "skinnerCooldownEndsAt"))
                if (!$util.isInteger(message.skinnerCooldownEndsAt) && !(message.skinnerCooldownEndsAt && $util.isInteger(message.skinnerCooldownEndsAt.low) && $util.isInteger(message.skinnerCooldownEndsAt.high)))
                    return "skinnerCooldownEndsAt: integer|Long expected";
            if (message.skinnerCooldownDuration != null && $Object.hasOwnProperty.call(message, "skinnerCooldownDuration"))
                if (!$util.isInteger(message.skinnerCooldownDuration) && !(message.skinnerCooldownDuration && $util.isInteger(message.skinnerCooldownDuration.low) && $util.isInteger(message.skinnerCooldownDuration.high)))
                    return "skinnerCooldownDuration: integer|Long expected";
            if (message.normalTriggerCount != null && $Object.hasOwnProperty.call(message, "normalTriggerCount"))
                if (!$util.isInteger(message.normalTriggerCount) && !(message.normalTriggerCount && $util.isInteger(message.normalTriggerCount.low) && $util.isInteger(message.normalTriggerCount.high)))
                    return "normalTriggerCount: integer|Long expected";
            if (message.armorTriggerCount != null && $Object.hasOwnProperty.call(message, "armorTriggerCount"))
                if (!$util.isInteger(message.armorTriggerCount) && !(message.armorTriggerCount && $util.isInteger(message.armorTriggerCount.low) && $util.isInteger(message.armorTriggerCount.high)))
                    return "armorTriggerCount: integer|Long expected";
            if (message.judgmentDayTriggerCount != null && $Object.hasOwnProperty.call(message, "judgmentDayTriggerCount"))
                if (!$util.isInteger(message.judgmentDayTriggerCount) && !(message.judgmentDayTriggerCount && $util.isInteger(message.judgmentDayTriggerCount.low) && $util.isInteger(message.judgmentDayTriggerCount.high)))
                    return "judgmentDayTriggerCount: integer|Long expected";
            if (message.autoStrikeTriggerCount != null && $Object.hasOwnProperty.call(message, "autoStrikeTriggerCount"))
                if (!$util.isInteger(message.autoStrikeTriggerCount) && !(message.autoStrikeTriggerCount && $util.isInteger(message.autoStrikeTriggerCount.low) && $util.isInteger(message.autoStrikeTriggerCount.high)))
                    return "autoStrikeTriggerCount: integer|Long expected";
            if (message.autoStrikeWindowSec != null && $Object.hasOwnProperty.call(message, "autoStrikeWindowSec"))
                if (!$util.isInteger(message.autoStrikeWindowSec) && !(message.autoStrikeWindowSec && $util.isInteger(message.autoStrikeWindowSec.low) && $util.isInteger(message.autoStrikeWindowSec.high)))
                    return "autoStrikeWindowSec: integer|Long expected";
            if (message.magicEchoTargetPart != null && $Object.hasOwnProperty.call(message, "magicEchoTargetPart"))
                if (!$util.isString(message.magicEchoTargetPart))
                    return "magicEchoTargetPart: string expected";
            if (message.magicEchoStacks != null && $Object.hasOwnProperty.call(message, "magicEchoStacks"))
                if (!$util.isInteger(message.magicEchoStacks) && !(message.magicEchoStacks && $util.isInteger(message.magicEchoStacks.low) && $util.isInteger(message.magicEchoStacks.high)))
                    return "magicEchoStacks: integer|Long expected";
            if (message.magicEchoExpiresAt != null && $Object.hasOwnProperty.call(message, "magicEchoExpiresAt"))
                if (!$util.isInteger(message.magicEchoExpiresAt) && !(message.magicEchoExpiresAt && $util.isInteger(message.magicEchoExpiresAt.low) && $util.isInteger(message.magicEchoExpiresAt.high)))
                    return "magicEchoExpiresAt: integer|Long expected";
            if (message.magicEchoCooldownEndsAt != null && $Object.hasOwnProperty.call(message, "magicEchoCooldownEndsAt"))
                if (!$util.isInteger(message.magicEchoCooldownEndsAt) && !(message.magicEchoCooldownEndsAt && $util.isInteger(message.magicEchoCooldownEndsAt.low) && $util.isInteger(message.magicEchoCooldownEndsAt.high)))
                    return "magicEchoCooldownEndsAt: integer|Long expected";
            if (message.magicEchoWindowSec != null && $Object.hasOwnProperty.call(message, "magicEchoWindowSec"))
                if (!$util.isInteger(message.magicEchoWindowSec) && !(message.magicEchoWindowSec && $util.isInteger(message.magicEchoWindowSec.low) && $util.isInteger(message.magicEchoWindowSec.high)))
                    return "magicEchoWindowSec: integer|Long expected";
            if (message.magicEchoRequiredHits != null && $Object.hasOwnProperty.call(message, "magicEchoRequiredHits"))
                if (!$util.isInteger(message.magicEchoRequiredHits) && !(message.magicEchoRequiredHits && $util.isInteger(message.magicEchoRequiredHits.low) && $util.isInteger(message.magicEchoRequiredHits.high)))
                    return "magicEchoRequiredHits: integer|Long expected";
            if (message.magicEchoCooldownSec != null && $Object.hasOwnProperty.call(message, "magicEchoCooldownSec"))
                if (!$util.isInteger(message.magicEchoCooldownSec) && !(message.magicEchoCooldownSec && $util.isInteger(message.magicEchoCooldownSec.low) && $util.isInteger(message.magicEchoCooldownSec.high)))
                    return "magicEchoCooldownSec: integer|Long expected";
            if (message.magicUltimateTrigger != null && $Object.hasOwnProperty.call(message, "magicUltimateTrigger"))
                if (!$util.isInteger(message.magicUltimateTrigger) && !(message.magicUltimateTrigger && $util.isInteger(message.magicUltimateTrigger.low) && $util.isInteger(message.magicUltimateTrigger.high)))
                    return "magicUltimateTrigger: integer|Long expected";
            if (message.magicUltimateCooldown != null && $Object.hasOwnProperty.call(message, "magicUltimateCooldown"))
                if (!$util.isInteger(message.magicUltimateCooldown) && !(message.magicUltimateCooldown && $util.isInteger(message.magicUltimateCooldown.low) && $util.isInteger(message.magicUltimateCooldown.high)))
                    return "magicUltimateCooldown: integer|Long expected";
            if (message.magicUltimateCooldownAt != null && $Object.hasOwnProperty.call(message, "magicUltimateCooldownAt"))
                if (!$util.isInteger(message.magicUltimateCooldownAt) && !(message.magicUltimateCooldownAt && $util.isInteger(message.magicUltimateCooldownAt.low) && $util.isInteger(message.magicUltimateCooldownAt.high)))
                    return "magicUltimateCooldownAt: integer|Long expected";
            if (message.partMagicTriggerCount != null && $Object.hasOwnProperty.call(message, "partMagicTriggerCount")) {
                if (!$util.isObject(message.partMagicTriggerCount))
                    return "partMagicTriggerCount: object expected";
                let key = $Object.keys(message.partMagicTriggerCount);
                for (let i = 0; i < key.length; ++i)
                    if (!$util.isInteger(message.partMagicTriggerCount[key[i]]) && !(message.partMagicTriggerCount[key[i]] && $util.isInteger(message.partMagicTriggerCount[key[i]].low) && $util.isInteger(message.partMagicTriggerCount[key[i]].high)))
                        return "partMagicTriggerCount: integer|Long{k:string} expected";
            }
            return null;
        };

        /**
         * Creates a TalentCombatState message from a plain object. Also converts values to their respective internal types.
         * @function fromObject
         * @memberof realtime.TalentCombatState
         * @static
         * @param {Object.<string,*>} object Plain object
         * @returns {realtime.TalentCombatState} TalentCombatState
         */
        TalentCombatState.fromObject = function (object, _depth) {
            if (object instanceof $root.realtime.TalentCombatState)
                return object;
            if (!$util.isObject(object))
                throw $TypeError(".realtime.TalentCombatState: object expected");
            if (_depth === $undefined)
                _depth = 0;
            if (_depth > $util.recursionLimit)
                throw $Error("max depth exceeded");
            let message = new $root.realtime.TalentCombatState();
            if (object.omenStacks != null)
                if ($Number(object.omenStacks) !== 0)
                    message.omenStacks = object.omenStacks | 0;
            if (object.bleeds) {
                if (!$util.isObject(object.bleeds))
                    throw $TypeError(".realtime.TalentCombatState.bleeds: object expected");
                message.bleeds = {};
                for (let keys = $Object.keys(object.bleeds), i = 0; i < keys.length; ++i) {
                    if (keys[i] === "__proto__")
                        $util.makeProp(message.bleeds, keys[i]);
                    if (!$util.isObject(object.bleeds[keys[i]]))
                        throw $TypeError(".realtime.TalentCombatState.bleeds: object expected");
                    message.bleeds[keys[i]] = $root.realtime.TalentBleedState.fromObject(object.bleeds[keys[i]], _depth + 1);
                }
            }
            if (object.collapseParts) {
                if (!$Array.isArray(object.collapseParts))
                    throw $TypeError(".realtime.TalentCombatState.collapseParts: array expected");
                message.collapseParts = $Array(object.collapseParts.length);
                for (let i = 0; i < object.collapseParts.length; ++i)
                    message.collapseParts[i] = object.collapseParts[i] | 0;
            }
            if (object.collapseEndsAt != null)
                if (typeof object.collapseEndsAt === "object" ? object.collapseEndsAt.low || object.collapseEndsAt.high : $Number(object.collapseEndsAt) !== 0)
                    if ($util.Long)
                        message.collapseEndsAt = $util.Long.fromValue(object.collapseEndsAt, false);
                    else if (typeof object.collapseEndsAt === "string")
                        message.collapseEndsAt = $parseInt(object.collapseEndsAt, 10);
                    else if (typeof object.collapseEndsAt === "number")
                        message.collapseEndsAt = object.collapseEndsAt;
                    else if (typeof object.collapseEndsAt === "object")
                        message.collapseEndsAt = new $util.LongBits(object.collapseEndsAt.low >>> 0, object.collapseEndsAt.high >>> 0).toNumber();
            if (object.collapseDuration != null)
                if (typeof object.collapseDuration === "object" ? object.collapseDuration.low || object.collapseDuration.high : $Number(object.collapseDuration) !== 0)
                    if ($util.Long)
                        message.collapseDuration = $util.Long.fromValue(object.collapseDuration, false);
                    else if (typeof object.collapseDuration === "string")
                        message.collapseDuration = $parseInt(object.collapseDuration, 10);
                    else if (typeof object.collapseDuration === "number")
                        message.collapseDuration = object.collapseDuration;
                    else if (typeof object.collapseDuration === "object")
                        message.collapseDuration = new $util.LongBits(object.collapseDuration.low >>> 0, object.collapseDuration.high >>> 0).toNumber();
            if (object.doomMarks) {
                if (!$Array.isArray(object.doomMarks))
                    throw $TypeError(".realtime.TalentCombatState.doomMarks: array expected");
                message.doomMarks = $Array(object.doomMarks.length);
                for (let i = 0; i < object.doomMarks.length; ++i)
                    message.doomMarks[i] = object.doomMarks[i] | 0;
            }
            if (object.hasTriggeredDoom != null)
                if (object.hasTriggeredDoom)
                    message.hasTriggeredDoom = $Boolean(object.hasTriggeredDoom);
            if (object.doomMarkCumDamage) {
                if (!$util.isObject(object.doomMarkCumDamage))
                    throw $TypeError(".realtime.TalentCombatState.doomMarkCumDamage: object expected");
                message.doomMarkCumDamage = {};
                for (let keys = $Object.keys(object.doomMarkCumDamage), i = 0; i < keys.length; ++i) {
                    if (keys[i] === "__proto__")
                        $util.makeProp(message.doomMarkCumDamage, keys[i]);
                    if ($util.Long)
                        message.doomMarkCumDamage[keys[i]] = $util.Long.fromValue(object.doomMarkCumDamage[keys[i]], false);
                    else if (typeof object.doomMarkCumDamage[keys[i]] === "string")
                        message.doomMarkCumDamage[keys[i]] = $parseInt(object.doomMarkCumDamage[keys[i]], 10);
                    else if (typeof object.doomMarkCumDamage[keys[i]] === "number")
                        message.doomMarkCumDamage[keys[i]] = object.doomMarkCumDamage[keys[i]];
                    else if (typeof object.doomMarkCumDamage[keys[i]] === "object")
                        message.doomMarkCumDamage[keys[i]] = new $util.LongBits(object.doomMarkCumDamage[keys[i]].low >>> 0, object.doomMarkCumDamage[keys[i]].high >>> 0).toNumber();
                }
            }
            if (object.silverStormRemaining != null)
                if ($Number(object.silverStormRemaining) !== 0)
                    message.silverStormRemaining = object.silverStormRemaining | 0;
            if (object.silverStormEndsAt != null)
                if (typeof object.silverStormEndsAt === "object" ? object.silverStormEndsAt.low || object.silverStormEndsAt.high : $Number(object.silverStormEndsAt) !== 0)
                    if ($util.Long)
                        message.silverStormEndsAt = $util.Long.fromValue(object.silverStormEndsAt, false);
                    else if (typeof object.silverStormEndsAt === "string")
                        message.silverStormEndsAt = $parseInt(object.silverStormEndsAt, 10);
                    else if (typeof object.silverStormEndsAt === "number")
                        message.silverStormEndsAt = object.silverStormEndsAt;
                    else if (typeof object.silverStormEndsAt === "object")
                        message.silverStormEndsAt = new $util.LongBits(object.silverStormEndsAt.low >>> 0, object.silverStormEndsAt.high >>> 0).toNumber();
            if (object.silverStormActive != null)
                if (object.silverStormActive)
                    message.silverStormActive = $Boolean(object.silverStormActive);
            if (object.autoStrikeTargetPart != null)
                if (typeof object.autoStrikeTargetPart !== "string" || object.autoStrikeTargetPart.length)
                    message.autoStrikeTargetPart = $String(object.autoStrikeTargetPart);
            if (object.autoStrikeComboCount != null)
                if (typeof object.autoStrikeComboCount === "object" ? object.autoStrikeComboCount.low || object.autoStrikeComboCount.high : $Number(object.autoStrikeComboCount) !== 0)
                    if ($util.Long)
                        message.autoStrikeComboCount = $util.Long.fromValue(object.autoStrikeComboCount, false);
                    else if (typeof object.autoStrikeComboCount === "string")
                        message.autoStrikeComboCount = $parseInt(object.autoStrikeComboCount, 10);
                    else if (typeof object.autoStrikeComboCount === "number")
                        message.autoStrikeComboCount = object.autoStrikeComboCount;
                    else if (typeof object.autoStrikeComboCount === "object")
                        message.autoStrikeComboCount = new $util.LongBits(object.autoStrikeComboCount.low >>> 0, object.autoStrikeComboCount.high >>> 0).toNumber();
            if (object.autoStrikeExpiresAt != null)
                if (typeof object.autoStrikeExpiresAt === "object" ? object.autoStrikeExpiresAt.low || object.autoStrikeExpiresAt.high : $Number(object.autoStrikeExpiresAt) !== 0)
                    if ($util.Long)
                        message.autoStrikeExpiresAt = $util.Long.fromValue(object.autoStrikeExpiresAt, false);
                    else if (typeof object.autoStrikeExpiresAt === "string")
                        message.autoStrikeExpiresAt = $parseInt(object.autoStrikeExpiresAt, 10);
                    else if (typeof object.autoStrikeExpiresAt === "number")
                        message.autoStrikeExpiresAt = object.autoStrikeExpiresAt;
                    else if (typeof object.autoStrikeExpiresAt === "object")
                        message.autoStrikeExpiresAt = new $util.LongBits(object.autoStrikeExpiresAt.low >>> 0, object.autoStrikeExpiresAt.high >>> 0).toNumber();
            if (object.lastFinalCutAt != null)
                if (typeof object.lastFinalCutAt === "object" ? object.lastFinalCutAt.low || object.lastFinalCutAt.high : $Number(object.lastFinalCutAt) !== 0)
                    if ($util.Long)
                        message.lastFinalCutAt = $util.Long.fromValue(object.lastFinalCutAt, false);
                    else if (typeof object.lastFinalCutAt === "string")
                        message.lastFinalCutAt = $parseInt(object.lastFinalCutAt, 10);
                    else if (typeof object.lastFinalCutAt === "number")
                        message.lastFinalCutAt = object.lastFinalCutAt;
                    else if (typeof object.lastFinalCutAt === "object")
                        message.lastFinalCutAt = new $util.LongBits(object.lastFinalCutAt.low >>> 0, object.lastFinalCutAt.high >>> 0).toNumber();
            if (object.judgmentDayUsed) {
                if (!$util.isObject(object.judgmentDayUsed))
                    throw $TypeError(".realtime.TalentCombatState.judgmentDayUsed: object expected");
                message.judgmentDayUsed = {};
                for (let keys = $Object.keys(object.judgmentDayUsed), i = 0; i < keys.length; ++i) {
                    if (keys[i] === "__proto__")
                        $util.makeProp(message.judgmentDayUsed, keys[i]);
                    if ($util.Long)
                        message.judgmentDayUsed[keys[i]] = $util.Long.fromValue(object.judgmentDayUsed[keys[i]], false);
                    else if (typeof object.judgmentDayUsed[keys[i]] === "string")
                        message.judgmentDayUsed[keys[i]] = $parseInt(object.judgmentDayUsed[keys[i]], 10);
                    else if (typeof object.judgmentDayUsed[keys[i]] === "number")
                        message.judgmentDayUsed[keys[i]] = object.judgmentDayUsed[keys[i]];
                    else if (typeof object.judgmentDayUsed[keys[i]] === "object")
                        message.judgmentDayUsed[keys[i]] = new $util.LongBits(object.judgmentDayUsed[keys[i]].low >>> 0, object.judgmentDayUsed[keys[i]].high >>> 0).toNumber();
                }
            }
            if (object.judgmentDayCooldownSec != null)
                if (typeof object.judgmentDayCooldownSec === "object" ? object.judgmentDayCooldownSec.low || object.judgmentDayCooldownSec.high : $Number(object.judgmentDayCooldownSec) !== 0)
                    if ($util.Long)
                        message.judgmentDayCooldownSec = $util.Long.fromValue(object.judgmentDayCooldownSec, false);
                    else if (typeof object.judgmentDayCooldownSec === "string")
                        message.judgmentDayCooldownSec = $parseInt(object.judgmentDayCooldownSec, 10);
                    else if (typeof object.judgmentDayCooldownSec === "number")
                        message.judgmentDayCooldownSec = object.judgmentDayCooldownSec;
                    else if (typeof object.judgmentDayCooldownSec === "object")
                        message.judgmentDayCooldownSec = new $util.LongBits(object.judgmentDayCooldownSec.low >>> 0, object.judgmentDayCooldownSec.high >>> 0).toNumber();
            if (object.partHeavyClickCount) {
                if (!$util.isObject(object.partHeavyClickCount))
                    throw $TypeError(".realtime.TalentCombatState.partHeavyClickCount: object expected");
                message.partHeavyClickCount = {};
                for (let keys = $Object.keys(object.partHeavyClickCount), i = 0; i < keys.length; ++i) {
                    if (keys[i] === "__proto__")
                        $util.makeProp(message.partHeavyClickCount, keys[i]);
                    if ($util.Long)
                        message.partHeavyClickCount[keys[i]] = $util.Long.fromValue(object.partHeavyClickCount[keys[i]], false);
                    else if (typeof object.partHeavyClickCount[keys[i]] === "string")
                        message.partHeavyClickCount[keys[i]] = $parseInt(object.partHeavyClickCount[keys[i]], 10);
                    else if (typeof object.partHeavyClickCount[keys[i]] === "number")
                        message.partHeavyClickCount[keys[i]] = object.partHeavyClickCount[keys[i]];
                    else if (typeof object.partHeavyClickCount[keys[i]] === "object")
                        message.partHeavyClickCount[keys[i]] = new $util.LongBits(object.partHeavyClickCount[keys[i]].low >>> 0, object.partHeavyClickCount[keys[i]].high >>> 0).toNumber();
                }
            }
            if (object.partJudgmentDayCount) {
                if (!$util.isObject(object.partJudgmentDayCount))
                    throw $TypeError(".realtime.TalentCombatState.partJudgmentDayCount: object expected");
                message.partJudgmentDayCount = {};
                for (let keys = $Object.keys(object.partJudgmentDayCount), i = 0; i < keys.length; ++i) {
                    if (keys[i] === "__proto__")
                        $util.makeProp(message.partJudgmentDayCount, keys[i]);
                    if ($util.Long)
                        message.partJudgmentDayCount[keys[i]] = $util.Long.fromValue(object.partJudgmentDayCount[keys[i]], false);
                    else if (typeof object.partJudgmentDayCount[keys[i]] === "string")
                        message.partJudgmentDayCount[keys[i]] = $parseInt(object.partJudgmentDayCount[keys[i]], 10);
                    else if (typeof object.partJudgmentDayCount[keys[i]] === "number")
                        message.partJudgmentDayCount[keys[i]] = object.partJudgmentDayCount[keys[i]];
                    else if (typeof object.partJudgmentDayCount[keys[i]] === "object")
                        message.partJudgmentDayCount[keys[i]] = new $util.LongBits(object.partJudgmentDayCount[keys[i]].low >>> 0, object.partJudgmentDayCount[keys[i]].high >>> 0).toNumber();
                }
            }
            if (object.partRetainedClicks) {
                if (!$util.isObject(object.partRetainedClicks))
                    throw $TypeError(".realtime.TalentCombatState.partRetainedClicks: object expected");
                message.partRetainedClicks = {};
                for (let keys = $Object.keys(object.partRetainedClicks), i = 0; i < keys.length; ++i) {
                    if (keys[i] === "__proto__")
                        $util.makeProp(message.partRetainedClicks, keys[i]);
                    if ($util.Long)
                        message.partRetainedClicks[keys[i]] = $util.Long.fromValue(object.partRetainedClicks[keys[i]], false);
                    else if (typeof object.partRetainedClicks[keys[i]] === "string")
                        message.partRetainedClicks[keys[i]] = $parseInt(object.partRetainedClicks[keys[i]], 10);
                    else if (typeof object.partRetainedClicks[keys[i]] === "number")
                        message.partRetainedClicks[keys[i]] = object.partRetainedClicks[keys[i]];
                    else if (typeof object.partRetainedClicks[keys[i]] === "object")
                        message.partRetainedClicks[keys[i]] = new $util.LongBits(object.partRetainedClicks[keys[i]].low >>> 0, object.partRetainedClicks[keys[i]].high >>> 0).toNumber();
                }
            }
            if (object.partStormComboCount) {
                if (!$util.isObject(object.partStormComboCount))
                    throw $TypeError(".realtime.TalentCombatState.partStormComboCount: object expected");
                message.partStormComboCount = {};
                for (let keys = $Object.keys(object.partStormComboCount), i = 0; i < keys.length; ++i) {
                    if (keys[i] === "__proto__")
                        $util.makeProp(message.partStormComboCount, keys[i]);
                    if ($util.Long)
                        message.partStormComboCount[keys[i]] = $util.Long.fromValue(object.partStormComboCount[keys[i]], false);
                    else if (typeof object.partStormComboCount[keys[i]] === "string")
                        message.partStormComboCount[keys[i]] = $parseInt(object.partStormComboCount[keys[i]], 10);
                    else if (typeof object.partStormComboCount[keys[i]] === "number")
                        message.partStormComboCount[keys[i]] = object.partStormComboCount[keys[i]];
                    else if (typeof object.partStormComboCount[keys[i]] === "object")
                        message.partStormComboCount[keys[i]] = new $util.LongBits(object.partStormComboCount[keys[i]].low >>> 0, object.partStormComboCount[keys[i]].high >>> 0).toNumber();
                }
            }
            if (object.skinnerParts) {
                if (!$util.isObject(object.skinnerParts))
                    throw $TypeError(".realtime.TalentCombatState.skinnerParts: object expected");
                message.skinnerParts = {};
                for (let keys = $Object.keys(object.skinnerParts), i = 0; i < keys.length; ++i) {
                    if (keys[i] === "__proto__")
                        $util.makeProp(message.skinnerParts, keys[i]);
                    if ($util.Long)
                        message.skinnerParts[keys[i]] = $util.Long.fromValue(object.skinnerParts[keys[i]], false);
                    else if (typeof object.skinnerParts[keys[i]] === "string")
                        message.skinnerParts[keys[i]] = $parseInt(object.skinnerParts[keys[i]], 10);
                    else if (typeof object.skinnerParts[keys[i]] === "number")
                        message.skinnerParts[keys[i]] = object.skinnerParts[keys[i]];
                    else if (typeof object.skinnerParts[keys[i]] === "object")
                        message.skinnerParts[keys[i]] = new $util.LongBits(object.skinnerParts[keys[i]].low >>> 0, object.skinnerParts[keys[i]].high >>> 0).toNumber();
                }
            }
            if (object.skinnerDurationByPart) {
                if (!$util.isObject(object.skinnerDurationByPart))
                    throw $TypeError(".realtime.TalentCombatState.skinnerDurationByPart: object expected");
                message.skinnerDurationByPart = {};
                for (let keys = $Object.keys(object.skinnerDurationByPart), i = 0; i < keys.length; ++i) {
                    if (keys[i] === "__proto__")
                        $util.makeProp(message.skinnerDurationByPart, keys[i]);
                    if ($util.Long)
                        message.skinnerDurationByPart[keys[i]] = $util.Long.fromValue(object.skinnerDurationByPart[keys[i]], false);
                    else if (typeof object.skinnerDurationByPart[keys[i]] === "string")
                        message.skinnerDurationByPart[keys[i]] = $parseInt(object.skinnerDurationByPart[keys[i]], 10);
                    else if (typeof object.skinnerDurationByPart[keys[i]] === "number")
                        message.skinnerDurationByPart[keys[i]] = object.skinnerDurationByPart[keys[i]];
                    else if (typeof object.skinnerDurationByPart[keys[i]] === "object")
                        message.skinnerDurationByPart[keys[i]] = new $util.LongBits(object.skinnerDurationByPart[keys[i]].low >>> 0, object.skinnerDurationByPart[keys[i]].high >>> 0).toNumber();
                }
            }
            if (object.skinnerCooldownEndsAt != null)
                if (typeof object.skinnerCooldownEndsAt === "object" ? object.skinnerCooldownEndsAt.low || object.skinnerCooldownEndsAt.high : $Number(object.skinnerCooldownEndsAt) !== 0)
                    if ($util.Long)
                        message.skinnerCooldownEndsAt = $util.Long.fromValue(object.skinnerCooldownEndsAt, false);
                    else if (typeof object.skinnerCooldownEndsAt === "string")
                        message.skinnerCooldownEndsAt = $parseInt(object.skinnerCooldownEndsAt, 10);
                    else if (typeof object.skinnerCooldownEndsAt === "number")
                        message.skinnerCooldownEndsAt = object.skinnerCooldownEndsAt;
                    else if (typeof object.skinnerCooldownEndsAt === "object")
                        message.skinnerCooldownEndsAt = new $util.LongBits(object.skinnerCooldownEndsAt.low >>> 0, object.skinnerCooldownEndsAt.high >>> 0).toNumber();
            if (object.skinnerCooldownDuration != null)
                if (typeof object.skinnerCooldownDuration === "object" ? object.skinnerCooldownDuration.low || object.skinnerCooldownDuration.high : $Number(object.skinnerCooldownDuration) !== 0)
                    if ($util.Long)
                        message.skinnerCooldownDuration = $util.Long.fromValue(object.skinnerCooldownDuration, false);
                    else if (typeof object.skinnerCooldownDuration === "string")
                        message.skinnerCooldownDuration = $parseInt(object.skinnerCooldownDuration, 10);
                    else if (typeof object.skinnerCooldownDuration === "number")
                        message.skinnerCooldownDuration = object.skinnerCooldownDuration;
                    else if (typeof object.skinnerCooldownDuration === "object")
                        message.skinnerCooldownDuration = new $util.LongBits(object.skinnerCooldownDuration.low >>> 0, object.skinnerCooldownDuration.high >>> 0).toNumber();
            if (object.normalTriggerCount != null)
                if (typeof object.normalTriggerCount === "object" ? object.normalTriggerCount.low || object.normalTriggerCount.high : $Number(object.normalTriggerCount) !== 0)
                    if ($util.Long)
                        message.normalTriggerCount = $util.Long.fromValue(object.normalTriggerCount, false);
                    else if (typeof object.normalTriggerCount === "string")
                        message.normalTriggerCount = $parseInt(object.normalTriggerCount, 10);
                    else if (typeof object.normalTriggerCount === "number")
                        message.normalTriggerCount = object.normalTriggerCount;
                    else if (typeof object.normalTriggerCount === "object")
                        message.normalTriggerCount = new $util.LongBits(object.normalTriggerCount.low >>> 0, object.normalTriggerCount.high >>> 0).toNumber();
            if (object.armorTriggerCount != null)
                if (typeof object.armorTriggerCount === "object" ? object.armorTriggerCount.low || object.armorTriggerCount.high : $Number(object.armorTriggerCount) !== 0)
                    if ($util.Long)
                        message.armorTriggerCount = $util.Long.fromValue(object.armorTriggerCount, false);
                    else if (typeof object.armorTriggerCount === "string")
                        message.armorTriggerCount = $parseInt(object.armorTriggerCount, 10);
                    else if (typeof object.armorTriggerCount === "number")
                        message.armorTriggerCount = object.armorTriggerCount;
                    else if (typeof object.armorTriggerCount === "object")
                        message.armorTriggerCount = new $util.LongBits(object.armorTriggerCount.low >>> 0, object.armorTriggerCount.high >>> 0).toNumber();
            if (object.judgmentDayTriggerCount != null)
                if (typeof object.judgmentDayTriggerCount === "object" ? object.judgmentDayTriggerCount.low || object.judgmentDayTriggerCount.high : $Number(object.judgmentDayTriggerCount) !== 0)
                    if ($util.Long)
                        message.judgmentDayTriggerCount = $util.Long.fromValue(object.judgmentDayTriggerCount, false);
                    else if (typeof object.judgmentDayTriggerCount === "string")
                        message.judgmentDayTriggerCount = $parseInt(object.judgmentDayTriggerCount, 10);
                    else if (typeof object.judgmentDayTriggerCount === "number")
                        message.judgmentDayTriggerCount = object.judgmentDayTriggerCount;
                    else if (typeof object.judgmentDayTriggerCount === "object")
                        message.judgmentDayTriggerCount = new $util.LongBits(object.judgmentDayTriggerCount.low >>> 0, object.judgmentDayTriggerCount.high >>> 0).toNumber();
            if (object.autoStrikeTriggerCount != null)
                if (typeof object.autoStrikeTriggerCount === "object" ? object.autoStrikeTriggerCount.low || object.autoStrikeTriggerCount.high : $Number(object.autoStrikeTriggerCount) !== 0)
                    if ($util.Long)
                        message.autoStrikeTriggerCount = $util.Long.fromValue(object.autoStrikeTriggerCount, false);
                    else if (typeof object.autoStrikeTriggerCount === "string")
                        message.autoStrikeTriggerCount = $parseInt(object.autoStrikeTriggerCount, 10);
                    else if (typeof object.autoStrikeTriggerCount === "number")
                        message.autoStrikeTriggerCount = object.autoStrikeTriggerCount;
                    else if (typeof object.autoStrikeTriggerCount === "object")
                        message.autoStrikeTriggerCount = new $util.LongBits(object.autoStrikeTriggerCount.low >>> 0, object.autoStrikeTriggerCount.high >>> 0).toNumber();
            if (object.autoStrikeWindowSec != null)
                if (typeof object.autoStrikeWindowSec === "object" ? object.autoStrikeWindowSec.low || object.autoStrikeWindowSec.high : $Number(object.autoStrikeWindowSec) !== 0)
                    if ($util.Long)
                        message.autoStrikeWindowSec = $util.Long.fromValue(object.autoStrikeWindowSec, false);
                    else if (typeof object.autoStrikeWindowSec === "string")
                        message.autoStrikeWindowSec = $parseInt(object.autoStrikeWindowSec, 10);
                    else if (typeof object.autoStrikeWindowSec === "number")
                        message.autoStrikeWindowSec = object.autoStrikeWindowSec;
                    else if (typeof object.autoStrikeWindowSec === "object")
                        message.autoStrikeWindowSec = new $util.LongBits(object.autoStrikeWindowSec.low >>> 0, object.autoStrikeWindowSec.high >>> 0).toNumber();
            if (object.magicEchoTargetPart != null)
                if (typeof object.magicEchoTargetPart !== "string" || object.magicEchoTargetPart.length)
                    message.magicEchoTargetPart = $String(object.magicEchoTargetPart);
            if (object.magicEchoStacks != null)
                if (typeof object.magicEchoStacks === "object" ? object.magicEchoStacks.low || object.magicEchoStacks.high : $Number(object.magicEchoStacks) !== 0)
                    if ($util.Long)
                        message.magicEchoStacks = $util.Long.fromValue(object.magicEchoStacks, false);
                    else if (typeof object.magicEchoStacks === "string")
                        message.magicEchoStacks = $parseInt(object.magicEchoStacks, 10);
                    else if (typeof object.magicEchoStacks === "number")
                        message.magicEchoStacks = object.magicEchoStacks;
                    else if (typeof object.magicEchoStacks === "object")
                        message.magicEchoStacks = new $util.LongBits(object.magicEchoStacks.low >>> 0, object.magicEchoStacks.high >>> 0).toNumber();
            if (object.magicEchoExpiresAt != null)
                if (typeof object.magicEchoExpiresAt === "object" ? object.magicEchoExpiresAt.low || object.magicEchoExpiresAt.high : $Number(object.magicEchoExpiresAt) !== 0)
                    if ($util.Long)
                        message.magicEchoExpiresAt = $util.Long.fromValue(object.magicEchoExpiresAt, false);
                    else if (typeof object.magicEchoExpiresAt === "string")
                        message.magicEchoExpiresAt = $parseInt(object.magicEchoExpiresAt, 10);
                    else if (typeof object.magicEchoExpiresAt === "number")
                        message.magicEchoExpiresAt = object.magicEchoExpiresAt;
                    else if (typeof object.magicEchoExpiresAt === "object")
                        message.magicEchoExpiresAt = new $util.LongBits(object.magicEchoExpiresAt.low >>> 0, object.magicEchoExpiresAt.high >>> 0).toNumber();
            if (object.magicEchoCooldownEndsAt != null)
                if (typeof object.magicEchoCooldownEndsAt === "object" ? object.magicEchoCooldownEndsAt.low || object.magicEchoCooldownEndsAt.high : $Number(object.magicEchoCooldownEndsAt) !== 0)
                    if ($util.Long)
                        message.magicEchoCooldownEndsAt = $util.Long.fromValue(object.magicEchoCooldownEndsAt, false);
                    else if (typeof object.magicEchoCooldownEndsAt === "string")
                        message.magicEchoCooldownEndsAt = $parseInt(object.magicEchoCooldownEndsAt, 10);
                    else if (typeof object.magicEchoCooldownEndsAt === "number")
                        message.magicEchoCooldownEndsAt = object.magicEchoCooldownEndsAt;
                    else if (typeof object.magicEchoCooldownEndsAt === "object")
                        message.magicEchoCooldownEndsAt = new $util.LongBits(object.magicEchoCooldownEndsAt.low >>> 0, object.magicEchoCooldownEndsAt.high >>> 0).toNumber();
            if (object.magicEchoWindowSec != null)
                if (typeof object.magicEchoWindowSec === "object" ? object.magicEchoWindowSec.low || object.magicEchoWindowSec.high : $Number(object.magicEchoWindowSec) !== 0)
                    if ($util.Long)
                        message.magicEchoWindowSec = $util.Long.fromValue(object.magicEchoWindowSec, false);
                    else if (typeof object.magicEchoWindowSec === "string")
                        message.magicEchoWindowSec = $parseInt(object.magicEchoWindowSec, 10);
                    else if (typeof object.magicEchoWindowSec === "number")
                        message.magicEchoWindowSec = object.magicEchoWindowSec;
                    else if (typeof object.magicEchoWindowSec === "object")
                        message.magicEchoWindowSec = new $util.LongBits(object.magicEchoWindowSec.low >>> 0, object.magicEchoWindowSec.high >>> 0).toNumber();
            if (object.magicEchoRequiredHits != null)
                if (typeof object.magicEchoRequiredHits === "object" ? object.magicEchoRequiredHits.low || object.magicEchoRequiredHits.high : $Number(object.magicEchoRequiredHits) !== 0)
                    if ($util.Long)
                        message.magicEchoRequiredHits = $util.Long.fromValue(object.magicEchoRequiredHits, false);
                    else if (typeof object.magicEchoRequiredHits === "string")
                        message.magicEchoRequiredHits = $parseInt(object.magicEchoRequiredHits, 10);
                    else if (typeof object.magicEchoRequiredHits === "number")
                        message.magicEchoRequiredHits = object.magicEchoRequiredHits;
                    else if (typeof object.magicEchoRequiredHits === "object")
                        message.magicEchoRequiredHits = new $util.LongBits(object.magicEchoRequiredHits.low >>> 0, object.magicEchoRequiredHits.high >>> 0).toNumber();
            if (object.magicEchoCooldownSec != null)
                if (typeof object.magicEchoCooldownSec === "object" ? object.magicEchoCooldownSec.low || object.magicEchoCooldownSec.high : $Number(object.magicEchoCooldownSec) !== 0)
                    if ($util.Long)
                        message.magicEchoCooldownSec = $util.Long.fromValue(object.magicEchoCooldownSec, false);
                    else if (typeof object.magicEchoCooldownSec === "string")
                        message.magicEchoCooldownSec = $parseInt(object.magicEchoCooldownSec, 10);
                    else if (typeof object.magicEchoCooldownSec === "number")
                        message.magicEchoCooldownSec = object.magicEchoCooldownSec;
                    else if (typeof object.magicEchoCooldownSec === "object")
                        message.magicEchoCooldownSec = new $util.LongBits(object.magicEchoCooldownSec.low >>> 0, object.magicEchoCooldownSec.high >>> 0).toNumber();
            if (object.magicUltimateTrigger != null)
                if (typeof object.magicUltimateTrigger === "object" ? object.magicUltimateTrigger.low || object.magicUltimateTrigger.high : $Number(object.magicUltimateTrigger) !== 0)
                    if ($util.Long)
                        message.magicUltimateTrigger = $util.Long.fromValue(object.magicUltimateTrigger, false);
                    else if (typeof object.magicUltimateTrigger === "string")
                        message.magicUltimateTrigger = $parseInt(object.magicUltimateTrigger, 10);
                    else if (typeof object.magicUltimateTrigger === "number")
                        message.magicUltimateTrigger = object.magicUltimateTrigger;
                    else if (typeof object.magicUltimateTrigger === "object")
                        message.magicUltimateTrigger = new $util.LongBits(object.magicUltimateTrigger.low >>> 0, object.magicUltimateTrigger.high >>> 0).toNumber();
            if (object.magicUltimateCooldown != null)
                if (typeof object.magicUltimateCooldown === "object" ? object.magicUltimateCooldown.low || object.magicUltimateCooldown.high : $Number(object.magicUltimateCooldown) !== 0)
                    if ($util.Long)
                        message.magicUltimateCooldown = $util.Long.fromValue(object.magicUltimateCooldown, false);
                    else if (typeof object.magicUltimateCooldown === "string")
                        message.magicUltimateCooldown = $parseInt(object.magicUltimateCooldown, 10);
                    else if (typeof object.magicUltimateCooldown === "number")
                        message.magicUltimateCooldown = object.magicUltimateCooldown;
                    else if (typeof object.magicUltimateCooldown === "object")
                        message.magicUltimateCooldown = new $util.LongBits(object.magicUltimateCooldown.low >>> 0, object.magicUltimateCooldown.high >>> 0).toNumber();
            if (object.magicUltimateCooldownAt != null)
                if (typeof object.magicUltimateCooldownAt === "object" ? object.magicUltimateCooldownAt.low || object.magicUltimateCooldownAt.high : $Number(object.magicUltimateCooldownAt) !== 0)
                    if ($util.Long)
                        message.magicUltimateCooldownAt = $util.Long.fromValue(object.magicUltimateCooldownAt, false);
                    else if (typeof object.magicUltimateCooldownAt === "string")
                        message.magicUltimateCooldownAt = $parseInt(object.magicUltimateCooldownAt, 10);
                    else if (typeof object.magicUltimateCooldownAt === "number")
                        message.magicUltimateCooldownAt = object.magicUltimateCooldownAt;
                    else if (typeof object.magicUltimateCooldownAt === "object")
                        message.magicUltimateCooldownAt = new $util.LongBits(object.magicUltimateCooldownAt.low >>> 0, object.magicUltimateCooldownAt.high >>> 0).toNumber();
            if (object.partMagicTriggerCount) {
                if (!$util.isObject(object.partMagicTriggerCount))
                    throw $TypeError(".realtime.TalentCombatState.partMagicTriggerCount: object expected");
                message.partMagicTriggerCount = {};
                for (let keys = $Object.keys(object.partMagicTriggerCount), i = 0; i < keys.length; ++i) {
                    if (keys[i] === "__proto__")
                        $util.makeProp(message.partMagicTriggerCount, keys[i]);
                    if ($util.Long)
                        message.partMagicTriggerCount[keys[i]] = $util.Long.fromValue(object.partMagicTriggerCount[keys[i]], false);
                    else if (typeof object.partMagicTriggerCount[keys[i]] === "string")
                        message.partMagicTriggerCount[keys[i]] = $parseInt(object.partMagicTriggerCount[keys[i]], 10);
                    else if (typeof object.partMagicTriggerCount[keys[i]] === "number")
                        message.partMagicTriggerCount[keys[i]] = object.partMagicTriggerCount[keys[i]];
                    else if (typeof object.partMagicTriggerCount[keys[i]] === "object")
                        message.partMagicTriggerCount[keys[i]] = new $util.LongBits(object.partMagicTriggerCount[keys[i]].low >>> 0, object.partMagicTriggerCount[keys[i]].high >>> 0).toNumber();
                }
            }
            return message;
        };

        /**
         * Creates a plain object from a TalentCombatState message. Also converts values to other types if specified.
         * @function toObject
         * @memberof realtime.TalentCombatState
         * @static
         * @param {realtime.TalentCombatState} message TalentCombatState
         * @param {$protobuf.IConversionOptions} [options] Conversion options
         * @returns {Object.<string,*>} Plain object
         */
        TalentCombatState.toObject = function (message, options, _depth) {
            if (!options)
                options = {};
            if (_depth === $undefined)
                _depth = 0;
            if (_depth > $util.recursionLimit)
                throw $Error("max depth exceeded");
            let object = {};
            if (options.arrays || options.defaults) {
                object.collapseParts = [];
                object.doomMarks = [];
            }
            if (options.objects || options.defaults) {
                object.bleeds = {};
                object.doomMarkCumDamage = {};
                object.judgmentDayUsed = {};
                object.partHeavyClickCount = {};
                object.partJudgmentDayCount = {};
                object.partRetainedClicks = {};
                object.partStormComboCount = {};
                object.skinnerParts = {};
                object.skinnerDurationByPart = {};
                object.partMagicTriggerCount = {};
            }
            if (options.defaults) {
                object.omenStacks = 0;
                if ($util.Long) {
                    let long = new $util.Long(0, 0, false);
                    object.collapseEndsAt = options.longs === $String ? long.toString() : options.longs === $Number ? long.toNumber() : typeof $BigInt !== "undefined" && options.longs === $BigInt ? long.toBigInt() : long;
                } else
                    object.collapseEndsAt = options.longs === $String ? "0" : typeof $BigInt !== "undefined" && options.longs === $BigInt ? $BigInt("0") : 0;
                if ($util.Long) {
                    let long = new $util.Long(0, 0, false);
                    object.collapseDuration = options.longs === $String ? long.toString() : options.longs === $Number ? long.toNumber() : typeof $BigInt !== "undefined" && options.longs === $BigInt ? long.toBigInt() : long;
                } else
                    object.collapseDuration = options.longs === $String ? "0" : typeof $BigInt !== "undefined" && options.longs === $BigInt ? $BigInt("0") : 0;
                object.hasTriggeredDoom = false;
                object.silverStormRemaining = 0;
                if ($util.Long) {
                    let long = new $util.Long(0, 0, false);
                    object.silverStormEndsAt = options.longs === $String ? long.toString() : options.longs === $Number ? long.toNumber() : typeof $BigInt !== "undefined" && options.longs === $BigInt ? long.toBigInt() : long;
                } else
                    object.silverStormEndsAt = options.longs === $String ? "0" : typeof $BigInt !== "undefined" && options.longs === $BigInt ? $BigInt("0") : 0;
                object.silverStormActive = false;
                object.autoStrikeTargetPart = "";
                if ($util.Long) {
                    let long = new $util.Long(0, 0, false);
                    object.autoStrikeComboCount = options.longs === $String ? long.toString() : options.longs === $Number ? long.toNumber() : typeof $BigInt !== "undefined" && options.longs === $BigInt ? long.toBigInt() : long;
                } else
                    object.autoStrikeComboCount = options.longs === $String ? "0" : typeof $BigInt !== "undefined" && options.longs === $BigInt ? $BigInt("0") : 0;
                if ($util.Long) {
                    let long = new $util.Long(0, 0, false);
                    object.autoStrikeExpiresAt = options.longs === $String ? long.toString() : options.longs === $Number ? long.toNumber() : typeof $BigInt !== "undefined" && options.longs === $BigInt ? long.toBigInt() : long;
                } else
                    object.autoStrikeExpiresAt = options.longs === $String ? "0" : typeof $BigInt !== "undefined" && options.longs === $BigInt ? $BigInt("0") : 0;
                if ($util.Long) {
                    let long = new $util.Long(0, 0, false);
                    object.lastFinalCutAt = options.longs === $String ? long.toString() : options.longs === $Number ? long.toNumber() : typeof $BigInt !== "undefined" && options.longs === $BigInt ? long.toBigInt() : long;
                } else
                    object.lastFinalCutAt = options.longs === $String ? "0" : typeof $BigInt !== "undefined" && options.longs === $BigInt ? $BigInt("0") : 0;
                if ($util.Long) {
                    let long = new $util.Long(0, 0, false);
                    object.judgmentDayCooldownSec = options.longs === $String ? long.toString() : options.longs === $Number ? long.toNumber() : typeof $BigInt !== "undefined" && options.longs === $BigInt ? long.toBigInt() : long;
                } else
                    object.judgmentDayCooldownSec = options.longs === $String ? "0" : typeof $BigInt !== "undefined" && options.longs === $BigInt ? $BigInt("0") : 0;
                if ($util.Long) {
                    let long = new $util.Long(0, 0, false);
                    object.skinnerCooldownEndsAt = options.longs === $String ? long.toString() : options.longs === $Number ? long.toNumber() : typeof $BigInt !== "undefined" && options.longs === $BigInt ? long.toBigInt() : long;
                } else
                    object.skinnerCooldownEndsAt = options.longs === $String ? "0" : typeof $BigInt !== "undefined" && options.longs === $BigInt ? $BigInt("0") : 0;
                if ($util.Long) {
                    let long = new $util.Long(0, 0, false);
                    object.skinnerCooldownDuration = options.longs === $String ? long.toString() : options.longs === $Number ? long.toNumber() : typeof $BigInt !== "undefined" && options.longs === $BigInt ? long.toBigInt() : long;
                } else
                    object.skinnerCooldownDuration = options.longs === $String ? "0" : typeof $BigInt !== "undefined" && options.longs === $BigInt ? $BigInt("0") : 0;
                if ($util.Long) {
                    let long = new $util.Long(0, 0, false);
                    object.normalTriggerCount = options.longs === $String ? long.toString() : options.longs === $Number ? long.toNumber() : typeof $BigInt !== "undefined" && options.longs === $BigInt ? long.toBigInt() : long;
                } else
                    object.normalTriggerCount = options.longs === $String ? "0" : typeof $BigInt !== "undefined" && options.longs === $BigInt ? $BigInt("0") : 0;
                if ($util.Long) {
                    let long = new $util.Long(0, 0, false);
                    object.armorTriggerCount = options.longs === $String ? long.toString() : options.longs === $Number ? long.toNumber() : typeof $BigInt !== "undefined" && options.longs === $BigInt ? long.toBigInt() : long;
                } else
                    object.armorTriggerCount = options.longs === $String ? "0" : typeof $BigInt !== "undefined" && options.longs === $BigInt ? $BigInt("0") : 0;
                if ($util.Long) {
                    let long = new $util.Long(0, 0, false);
                    object.judgmentDayTriggerCount = options.longs === $String ? long.toString() : options.longs === $Number ? long.toNumber() : typeof $BigInt !== "undefined" && options.longs === $BigInt ? long.toBigInt() : long;
                } else
                    object.judgmentDayTriggerCount = options.longs === $String ? "0" : typeof $BigInt !== "undefined" && options.longs === $BigInt ? $BigInt("0") : 0;
                if ($util.Long) {
                    let long = new $util.Long(0, 0, false);
                    object.autoStrikeTriggerCount = options.longs === $String ? long.toString() : options.longs === $Number ? long.toNumber() : typeof $BigInt !== "undefined" && options.longs === $BigInt ? long.toBigInt() : long;
                } else
                    object.autoStrikeTriggerCount = options.longs === $String ? "0" : typeof $BigInt !== "undefined" && options.longs === $BigInt ? $BigInt("0") : 0;
                if ($util.Long) {
                    let long = new $util.Long(0, 0, false);
                    object.autoStrikeWindowSec = options.longs === $String ? long.toString() : options.longs === $Number ? long.toNumber() : typeof $BigInt !== "undefined" && options.longs === $BigInt ? long.toBigInt() : long;
                } else
                    object.autoStrikeWindowSec = options.longs === $String ? "0" : typeof $BigInt !== "undefined" && options.longs === $BigInt ? $BigInt("0") : 0;
                object.magicEchoTargetPart = "";
                if ($util.Long) {
                    let long = new $util.Long(0, 0, false);
                    object.magicEchoStacks = options.longs === $String ? long.toString() : options.longs === $Number ? long.toNumber() : typeof $BigInt !== "undefined" && options.longs === $BigInt ? long.toBigInt() : long;
                } else
                    object.magicEchoStacks = options.longs === $String ? "0" : typeof $BigInt !== "undefined" && options.longs === $BigInt ? $BigInt("0") : 0;
                if ($util.Long) {
                    let long = new $util.Long(0, 0, false);
                    object.magicEchoExpiresAt = options.longs === $String ? long.toString() : options.longs === $Number ? long.toNumber() : typeof $BigInt !== "undefined" && options.longs === $BigInt ? long.toBigInt() : long;
                } else
                    object.magicEchoExpiresAt = options.longs === $String ? "0" : typeof $BigInt !== "undefined" && options.longs === $BigInt ? $BigInt("0") : 0;
                if ($util.Long) {
                    let long = new $util.Long(0, 0, false);
                    object.magicEchoCooldownEndsAt = options.longs === $String ? long.toString() : options.longs === $Number ? long.toNumber() : typeof $BigInt !== "undefined" && options.longs === $BigInt ? long.toBigInt() : long;
                } else
                    object.magicEchoCooldownEndsAt = options.longs === $String ? "0" : typeof $BigInt !== "undefined" && options.longs === $BigInt ? $BigInt("0") : 0;
                if ($util.Long) {
                    let long = new $util.Long(0, 0, false);
                    object.magicEchoWindowSec = options.longs === $String ? long.toString() : options.longs === $Number ? long.toNumber() : typeof $BigInt !== "undefined" && options.longs === $BigInt ? long.toBigInt() : long;
                } else
                    object.magicEchoWindowSec = options.longs === $String ? "0" : typeof $BigInt !== "undefined" && options.longs === $BigInt ? $BigInt("0") : 0;
                if ($util.Long) {
                    let long = new $util.Long(0, 0, false);
                    object.magicEchoRequiredHits = options.longs === $String ? long.toString() : options.longs === $Number ? long.toNumber() : typeof $BigInt !== "undefined" && options.longs === $BigInt ? long.toBigInt() : long;
                } else
                    object.magicEchoRequiredHits = options.longs === $String ? "0" : typeof $BigInt !== "undefined" && options.longs === $BigInt ? $BigInt("0") : 0;
                if ($util.Long) {
                    let long = new $util.Long(0, 0, false);
                    object.magicEchoCooldownSec = options.longs === $String ? long.toString() : options.longs === $Number ? long.toNumber() : typeof $BigInt !== "undefined" && options.longs === $BigInt ? long.toBigInt() : long;
                } else
                    object.magicEchoCooldownSec = options.longs === $String ? "0" : typeof $BigInt !== "undefined" && options.longs === $BigInt ? $BigInt("0") : 0;
                if ($util.Long) {
                    let long = new $util.Long(0, 0, false);
                    object.magicUltimateTrigger = options.longs === $String ? long.toString() : options.longs === $Number ? long.toNumber() : typeof $BigInt !== "undefined" && options.longs === $BigInt ? long.toBigInt() : long;
                } else
                    object.magicUltimateTrigger = options.longs === $String ? "0" : typeof $BigInt !== "undefined" && options.longs === $BigInt ? $BigInt("0") : 0;
                if ($util.Long) {
                    let long = new $util.Long(0, 0, false);
                    object.magicUltimateCooldown = options.longs === $String ? long.toString() : options.longs === $Number ? long.toNumber() : typeof $BigInt !== "undefined" && options.longs === $BigInt ? long.toBigInt() : long;
                } else
                    object.magicUltimateCooldown = options.longs === $String ? "0" : typeof $BigInt !== "undefined" && options.longs === $BigInt ? $BigInt("0") : 0;
                if ($util.Long) {
                    let long = new $util.Long(0, 0, false);
                    object.magicUltimateCooldownAt = options.longs === $String ? long.toString() : options.longs === $Number ? long.toNumber() : typeof $BigInt !== "undefined" && options.longs === $BigInt ? long.toBigInt() : long;
                } else
                    object.magicUltimateCooldownAt = options.longs === $String ? "0" : typeof $BigInt !== "undefined" && options.longs === $BigInt ? $BigInt("0") : 0;
            }
            if (message.omenStacks != null && $Object.hasOwnProperty.call(message, "omenStacks"))
                object.omenStacks = message.omenStacks;
            let keys2;
            if (message.bleeds && (keys2 = $Object.keys(message.bleeds)).length) {
                object.bleeds = {};
                for (let j = 0; j < keys2.length; ++j) {
                    if (keys2[j] === "__proto__")
                        $util.makeProp(object.bleeds, keys2[j]);
                    object.bleeds[keys2[j]] = $root.realtime.TalentBleedState.toObject(message.bleeds[keys2[j]], options, _depth + 1);
                }
            }
            if (message.collapseParts && message.collapseParts.length) {
                object.collapseParts = $Array(message.collapseParts.length);
                for (let j = 0; j < message.collapseParts.length; ++j)
                    object.collapseParts[j] = message.collapseParts[j];
            }
            if (message.collapseEndsAt != null && $Object.hasOwnProperty.call(message, "collapseEndsAt"))
                if (typeof $BigInt !== "undefined" && options.longs === $BigInt)
                    object.collapseEndsAt = typeof message.collapseEndsAt === "number" ? $BigInt(message.collapseEndsAt) : $util.Long.fromBits(message.collapseEndsAt.low >>> 0, message.collapseEndsAt.high >>> 0, false).toBigInt();
                else if (typeof message.collapseEndsAt === "number")
                    object.collapseEndsAt = options.longs === $String ? $String(message.collapseEndsAt) : message.collapseEndsAt;
                else
                    object.collapseEndsAt = options.longs === $String ? $util.Long.prototype.toString.call(message.collapseEndsAt) : options.longs === $Number ? new $util.LongBits(message.collapseEndsAt.low >>> 0, message.collapseEndsAt.high >>> 0).toNumber() : message.collapseEndsAt;
            if (message.collapseDuration != null && $Object.hasOwnProperty.call(message, "collapseDuration"))
                if (typeof $BigInt !== "undefined" && options.longs === $BigInt)
                    object.collapseDuration = typeof message.collapseDuration === "number" ? $BigInt(message.collapseDuration) : $util.Long.fromBits(message.collapseDuration.low >>> 0, message.collapseDuration.high >>> 0, false).toBigInt();
                else if (typeof message.collapseDuration === "number")
                    object.collapseDuration = options.longs === $String ? $String(message.collapseDuration) : message.collapseDuration;
                else
                    object.collapseDuration = options.longs === $String ? $util.Long.prototype.toString.call(message.collapseDuration) : options.longs === $Number ? new $util.LongBits(message.collapseDuration.low >>> 0, message.collapseDuration.high >>> 0).toNumber() : message.collapseDuration;
            if (message.doomMarks && message.doomMarks.length) {
                object.doomMarks = $Array(message.doomMarks.length);
                for (let j = 0; j < message.doomMarks.length; ++j)
                    object.doomMarks[j] = message.doomMarks[j];
            }
            if (message.hasTriggeredDoom != null && $Object.hasOwnProperty.call(message, "hasTriggeredDoom"))
                object.hasTriggeredDoom = message.hasTriggeredDoom;
            if (message.doomMarkCumDamage && (keys2 = $Object.keys(message.doomMarkCumDamage)).length) {
                object.doomMarkCumDamage = {};
                for (let j = 0; j < keys2.length; ++j) {
                    if (keys2[j] === "__proto__")
                        $util.makeProp(object.doomMarkCumDamage, keys2[j]);
                    if (typeof $BigInt !== "undefined" && options.longs === $BigInt)
                        object.doomMarkCumDamage[keys2[j]] = typeof message.doomMarkCumDamage[keys2[j]] === "number" ? $BigInt(message.doomMarkCumDamage[keys2[j]]) : $util.Long.fromBits(message.doomMarkCumDamage[keys2[j]].low >>> 0, message.doomMarkCumDamage[keys2[j]].high >>> 0, false).toBigInt();
                    else if (typeof message.doomMarkCumDamage[keys2[j]] === "number")
                        object.doomMarkCumDamage[keys2[j]] = options.longs === $String ? $String(message.doomMarkCumDamage[keys2[j]]) : message.doomMarkCumDamage[keys2[j]];
                    else
                        object.doomMarkCumDamage[keys2[j]] = options.longs === $String ? $util.Long.prototype.toString.call(message.doomMarkCumDamage[keys2[j]]) : options.longs === $Number ? new $util.LongBits(message.doomMarkCumDamage[keys2[j]].low >>> 0, message.doomMarkCumDamage[keys2[j]].high >>> 0).toNumber() : message.doomMarkCumDamage[keys2[j]];
                }
            }
            if (message.silverStormRemaining != null && $Object.hasOwnProperty.call(message, "silverStormRemaining"))
                object.silverStormRemaining = message.silverStormRemaining;
            if (message.silverStormEndsAt != null && $Object.hasOwnProperty.call(message, "silverStormEndsAt"))
                if (typeof $BigInt !== "undefined" && options.longs === $BigInt)
                    object.silverStormEndsAt = typeof message.silverStormEndsAt === "number" ? $BigInt(message.silverStormEndsAt) : $util.Long.fromBits(message.silverStormEndsAt.low >>> 0, message.silverStormEndsAt.high >>> 0, false).toBigInt();
                else if (typeof message.silverStormEndsAt === "number")
                    object.silverStormEndsAt = options.longs === $String ? $String(message.silverStormEndsAt) : message.silverStormEndsAt;
                else
                    object.silverStormEndsAt = options.longs === $String ? $util.Long.prototype.toString.call(message.silverStormEndsAt) : options.longs === $Number ? new $util.LongBits(message.silverStormEndsAt.low >>> 0, message.silverStormEndsAt.high >>> 0).toNumber() : message.silverStormEndsAt;
            if (message.silverStormActive != null && $Object.hasOwnProperty.call(message, "silverStormActive"))
                object.silverStormActive = message.silverStormActive;
            if (message.autoStrikeTargetPart != null && $Object.hasOwnProperty.call(message, "autoStrikeTargetPart"))
                object.autoStrikeTargetPart = message.autoStrikeTargetPart;
            if (message.autoStrikeComboCount != null && $Object.hasOwnProperty.call(message, "autoStrikeComboCount"))
                if (typeof $BigInt !== "undefined" && options.longs === $BigInt)
                    object.autoStrikeComboCount = typeof message.autoStrikeComboCount === "number" ? $BigInt(message.autoStrikeComboCount) : $util.Long.fromBits(message.autoStrikeComboCount.low >>> 0, message.autoStrikeComboCount.high >>> 0, false).toBigInt();
                else if (typeof message.autoStrikeComboCount === "number")
                    object.autoStrikeComboCount = options.longs === $String ? $String(message.autoStrikeComboCount) : message.autoStrikeComboCount;
                else
                    object.autoStrikeComboCount = options.longs === $String ? $util.Long.prototype.toString.call(message.autoStrikeComboCount) : options.longs === $Number ? new $util.LongBits(message.autoStrikeComboCount.low >>> 0, message.autoStrikeComboCount.high >>> 0).toNumber() : message.autoStrikeComboCount;
            if (message.autoStrikeExpiresAt != null && $Object.hasOwnProperty.call(message, "autoStrikeExpiresAt"))
                if (typeof $BigInt !== "undefined" && options.longs === $BigInt)
                    object.autoStrikeExpiresAt = typeof message.autoStrikeExpiresAt === "number" ? $BigInt(message.autoStrikeExpiresAt) : $util.Long.fromBits(message.autoStrikeExpiresAt.low >>> 0, message.autoStrikeExpiresAt.high >>> 0, false).toBigInt();
                else if (typeof message.autoStrikeExpiresAt === "number")
                    object.autoStrikeExpiresAt = options.longs === $String ? $String(message.autoStrikeExpiresAt) : message.autoStrikeExpiresAt;
                else
                    object.autoStrikeExpiresAt = options.longs === $String ? $util.Long.prototype.toString.call(message.autoStrikeExpiresAt) : options.longs === $Number ? new $util.LongBits(message.autoStrikeExpiresAt.low >>> 0, message.autoStrikeExpiresAt.high >>> 0).toNumber() : message.autoStrikeExpiresAt;
            if (message.lastFinalCutAt != null && $Object.hasOwnProperty.call(message, "lastFinalCutAt"))
                if (typeof $BigInt !== "undefined" && options.longs === $BigInt)
                    object.lastFinalCutAt = typeof message.lastFinalCutAt === "number" ? $BigInt(message.lastFinalCutAt) : $util.Long.fromBits(message.lastFinalCutAt.low >>> 0, message.lastFinalCutAt.high >>> 0, false).toBigInt();
                else if (typeof message.lastFinalCutAt === "number")
                    object.lastFinalCutAt = options.longs === $String ? $String(message.lastFinalCutAt) : message.lastFinalCutAt;
                else
                    object.lastFinalCutAt = options.longs === $String ? $util.Long.prototype.toString.call(message.lastFinalCutAt) : options.longs === $Number ? new $util.LongBits(message.lastFinalCutAt.low >>> 0, message.lastFinalCutAt.high >>> 0).toNumber() : message.lastFinalCutAt;
            if (message.judgmentDayUsed && (keys2 = $Object.keys(message.judgmentDayUsed)).length) {
                object.judgmentDayUsed = {};
                for (let j = 0; j < keys2.length; ++j) {
                    if (keys2[j] === "__proto__")
                        $util.makeProp(object.judgmentDayUsed, keys2[j]);
                    if (typeof $BigInt !== "undefined" && options.longs === $BigInt)
                        object.judgmentDayUsed[keys2[j]] = typeof message.judgmentDayUsed[keys2[j]] === "number" ? $BigInt(message.judgmentDayUsed[keys2[j]]) : $util.Long.fromBits(message.judgmentDayUsed[keys2[j]].low >>> 0, message.judgmentDayUsed[keys2[j]].high >>> 0, false).toBigInt();
                    else if (typeof message.judgmentDayUsed[keys2[j]] === "number")
                        object.judgmentDayUsed[keys2[j]] = options.longs === $String ? $String(message.judgmentDayUsed[keys2[j]]) : message.judgmentDayUsed[keys2[j]];
                    else
                        object.judgmentDayUsed[keys2[j]] = options.longs === $String ? $util.Long.prototype.toString.call(message.judgmentDayUsed[keys2[j]]) : options.longs === $Number ? new $util.LongBits(message.judgmentDayUsed[keys2[j]].low >>> 0, message.judgmentDayUsed[keys2[j]].high >>> 0).toNumber() : message.judgmentDayUsed[keys2[j]];
                }
            }
            if (message.judgmentDayCooldownSec != null && $Object.hasOwnProperty.call(message, "judgmentDayCooldownSec"))
                if (typeof $BigInt !== "undefined" && options.longs === $BigInt)
                    object.judgmentDayCooldownSec = typeof message.judgmentDayCooldownSec === "number" ? $BigInt(message.judgmentDayCooldownSec) : $util.Long.fromBits(message.judgmentDayCooldownSec.low >>> 0, message.judgmentDayCooldownSec.high >>> 0, false).toBigInt();
                else if (typeof message.judgmentDayCooldownSec === "number")
                    object.judgmentDayCooldownSec = options.longs === $String ? $String(message.judgmentDayCooldownSec) : message.judgmentDayCooldownSec;
                else
                    object.judgmentDayCooldownSec = options.longs === $String ? $util.Long.prototype.toString.call(message.judgmentDayCooldownSec) : options.longs === $Number ? new $util.LongBits(message.judgmentDayCooldownSec.low >>> 0, message.judgmentDayCooldownSec.high >>> 0).toNumber() : message.judgmentDayCooldownSec;
            if (message.partHeavyClickCount && (keys2 = $Object.keys(message.partHeavyClickCount)).length) {
                object.partHeavyClickCount = {};
                for (let j = 0; j < keys2.length; ++j) {
                    if (keys2[j] === "__proto__")
                        $util.makeProp(object.partHeavyClickCount, keys2[j]);
                    if (typeof $BigInt !== "undefined" && options.longs === $BigInt)
                        object.partHeavyClickCount[keys2[j]] = typeof message.partHeavyClickCount[keys2[j]] === "number" ? $BigInt(message.partHeavyClickCount[keys2[j]]) : $util.Long.fromBits(message.partHeavyClickCount[keys2[j]].low >>> 0, message.partHeavyClickCount[keys2[j]].high >>> 0, false).toBigInt();
                    else if (typeof message.partHeavyClickCount[keys2[j]] === "number")
                        object.partHeavyClickCount[keys2[j]] = options.longs === $String ? $String(message.partHeavyClickCount[keys2[j]]) : message.partHeavyClickCount[keys2[j]];
                    else
                        object.partHeavyClickCount[keys2[j]] = options.longs === $String ? $util.Long.prototype.toString.call(message.partHeavyClickCount[keys2[j]]) : options.longs === $Number ? new $util.LongBits(message.partHeavyClickCount[keys2[j]].low >>> 0, message.partHeavyClickCount[keys2[j]].high >>> 0).toNumber() : message.partHeavyClickCount[keys2[j]];
                }
            }
            if (message.partJudgmentDayCount && (keys2 = $Object.keys(message.partJudgmentDayCount)).length) {
                object.partJudgmentDayCount = {};
                for (let j = 0; j < keys2.length; ++j) {
                    if (keys2[j] === "__proto__")
                        $util.makeProp(object.partJudgmentDayCount, keys2[j]);
                    if (typeof $BigInt !== "undefined" && options.longs === $BigInt)
                        object.partJudgmentDayCount[keys2[j]] = typeof message.partJudgmentDayCount[keys2[j]] === "number" ? $BigInt(message.partJudgmentDayCount[keys2[j]]) : $util.Long.fromBits(message.partJudgmentDayCount[keys2[j]].low >>> 0, message.partJudgmentDayCount[keys2[j]].high >>> 0, false).toBigInt();
                    else if (typeof message.partJudgmentDayCount[keys2[j]] === "number")
                        object.partJudgmentDayCount[keys2[j]] = options.longs === $String ? $String(message.partJudgmentDayCount[keys2[j]]) : message.partJudgmentDayCount[keys2[j]];
                    else
                        object.partJudgmentDayCount[keys2[j]] = options.longs === $String ? $util.Long.prototype.toString.call(message.partJudgmentDayCount[keys2[j]]) : options.longs === $Number ? new $util.LongBits(message.partJudgmentDayCount[keys2[j]].low >>> 0, message.partJudgmentDayCount[keys2[j]].high >>> 0).toNumber() : message.partJudgmentDayCount[keys2[j]];
                }
            }
            if (message.partRetainedClicks && (keys2 = $Object.keys(message.partRetainedClicks)).length) {
                object.partRetainedClicks = {};
                for (let j = 0; j < keys2.length; ++j) {
                    if (keys2[j] === "__proto__")
                        $util.makeProp(object.partRetainedClicks, keys2[j]);
                    if (typeof $BigInt !== "undefined" && options.longs === $BigInt)
                        object.partRetainedClicks[keys2[j]] = typeof message.partRetainedClicks[keys2[j]] === "number" ? $BigInt(message.partRetainedClicks[keys2[j]]) : $util.Long.fromBits(message.partRetainedClicks[keys2[j]].low >>> 0, message.partRetainedClicks[keys2[j]].high >>> 0, false).toBigInt();
                    else if (typeof message.partRetainedClicks[keys2[j]] === "number")
                        object.partRetainedClicks[keys2[j]] = options.longs === $String ? $String(message.partRetainedClicks[keys2[j]]) : message.partRetainedClicks[keys2[j]];
                    else
                        object.partRetainedClicks[keys2[j]] = options.longs === $String ? $util.Long.prototype.toString.call(message.partRetainedClicks[keys2[j]]) : options.longs === $Number ? new $util.LongBits(message.partRetainedClicks[keys2[j]].low >>> 0, message.partRetainedClicks[keys2[j]].high >>> 0).toNumber() : message.partRetainedClicks[keys2[j]];
                }
            }
            if (message.partStormComboCount && (keys2 = $Object.keys(message.partStormComboCount)).length) {
                object.partStormComboCount = {};
                for (let j = 0; j < keys2.length; ++j) {
                    if (keys2[j] === "__proto__")
                        $util.makeProp(object.partStormComboCount, keys2[j]);
                    if (typeof $BigInt !== "undefined" && options.longs === $BigInt)
                        object.partStormComboCount[keys2[j]] = typeof message.partStormComboCount[keys2[j]] === "number" ? $BigInt(message.partStormComboCount[keys2[j]]) : $util.Long.fromBits(message.partStormComboCount[keys2[j]].low >>> 0, message.partStormComboCount[keys2[j]].high >>> 0, false).toBigInt();
                    else if (typeof message.partStormComboCount[keys2[j]] === "number")
                        object.partStormComboCount[keys2[j]] = options.longs === $String ? $String(message.partStormComboCount[keys2[j]]) : message.partStormComboCount[keys2[j]];
                    else
                        object.partStormComboCount[keys2[j]] = options.longs === $String ? $util.Long.prototype.toString.call(message.partStormComboCount[keys2[j]]) : options.longs === $Number ? new $util.LongBits(message.partStormComboCount[keys2[j]].low >>> 0, message.partStormComboCount[keys2[j]].high >>> 0).toNumber() : message.partStormComboCount[keys2[j]];
                }
            }
            if (message.skinnerParts && (keys2 = $Object.keys(message.skinnerParts)).length) {
                object.skinnerParts = {};
                for (let j = 0; j < keys2.length; ++j) {
                    if (keys2[j] === "__proto__")
                        $util.makeProp(object.skinnerParts, keys2[j]);
                    if (typeof $BigInt !== "undefined" && options.longs === $BigInt)
                        object.skinnerParts[keys2[j]] = typeof message.skinnerParts[keys2[j]] === "number" ? $BigInt(message.skinnerParts[keys2[j]]) : $util.Long.fromBits(message.skinnerParts[keys2[j]].low >>> 0, message.skinnerParts[keys2[j]].high >>> 0, false).toBigInt();
                    else if (typeof message.skinnerParts[keys2[j]] === "number")
                        object.skinnerParts[keys2[j]] = options.longs === $String ? $String(message.skinnerParts[keys2[j]]) : message.skinnerParts[keys2[j]];
                    else
                        object.skinnerParts[keys2[j]] = options.longs === $String ? $util.Long.prototype.toString.call(message.skinnerParts[keys2[j]]) : options.longs === $Number ? new $util.LongBits(message.skinnerParts[keys2[j]].low >>> 0, message.skinnerParts[keys2[j]].high >>> 0).toNumber() : message.skinnerParts[keys2[j]];
                }
            }
            if (message.skinnerDurationByPart && (keys2 = $Object.keys(message.skinnerDurationByPart)).length) {
                object.skinnerDurationByPart = {};
                for (let j = 0; j < keys2.length; ++j) {
                    if (keys2[j] === "__proto__")
                        $util.makeProp(object.skinnerDurationByPart, keys2[j]);
                    if (typeof $BigInt !== "undefined" && options.longs === $BigInt)
                        object.skinnerDurationByPart[keys2[j]] = typeof message.skinnerDurationByPart[keys2[j]] === "number" ? $BigInt(message.skinnerDurationByPart[keys2[j]]) : $util.Long.fromBits(message.skinnerDurationByPart[keys2[j]].low >>> 0, message.skinnerDurationByPart[keys2[j]].high >>> 0, false).toBigInt();
                    else if (typeof message.skinnerDurationByPart[keys2[j]] === "number")
                        object.skinnerDurationByPart[keys2[j]] = options.longs === $String ? $String(message.skinnerDurationByPart[keys2[j]]) : message.skinnerDurationByPart[keys2[j]];
                    else
                        object.skinnerDurationByPart[keys2[j]] = options.longs === $String ? $util.Long.prototype.toString.call(message.skinnerDurationByPart[keys2[j]]) : options.longs === $Number ? new $util.LongBits(message.skinnerDurationByPart[keys2[j]].low >>> 0, message.skinnerDurationByPart[keys2[j]].high >>> 0).toNumber() : message.skinnerDurationByPart[keys2[j]];
                }
            }
            if (message.skinnerCooldownEndsAt != null && $Object.hasOwnProperty.call(message, "skinnerCooldownEndsAt"))
                if (typeof $BigInt !== "undefined" && options.longs === $BigInt)
                    object.skinnerCooldownEndsAt = typeof message.skinnerCooldownEndsAt === "number" ? $BigInt(message.skinnerCooldownEndsAt) : $util.Long.fromBits(message.skinnerCooldownEndsAt.low >>> 0, message.skinnerCooldownEndsAt.high >>> 0, false).toBigInt();
                else if (typeof message.skinnerCooldownEndsAt === "number")
                    object.skinnerCooldownEndsAt = options.longs === $String ? $String(message.skinnerCooldownEndsAt) : message.skinnerCooldownEndsAt;
                else
                    object.skinnerCooldownEndsAt = options.longs === $String ? $util.Long.prototype.toString.call(message.skinnerCooldownEndsAt) : options.longs === $Number ? new $util.LongBits(message.skinnerCooldownEndsAt.low >>> 0, message.skinnerCooldownEndsAt.high >>> 0).toNumber() : message.skinnerCooldownEndsAt;
            if (message.skinnerCooldownDuration != null && $Object.hasOwnProperty.call(message, "skinnerCooldownDuration"))
                if (typeof $BigInt !== "undefined" && options.longs === $BigInt)
                    object.skinnerCooldownDuration = typeof message.skinnerCooldownDuration === "number" ? $BigInt(message.skinnerCooldownDuration) : $util.Long.fromBits(message.skinnerCooldownDuration.low >>> 0, message.skinnerCooldownDuration.high >>> 0, false).toBigInt();
                else if (typeof message.skinnerCooldownDuration === "number")
                    object.skinnerCooldownDuration = options.longs === $String ? $String(message.skinnerCooldownDuration) : message.skinnerCooldownDuration;
                else
                    object.skinnerCooldownDuration = options.longs === $String ? $util.Long.prototype.toString.call(message.skinnerCooldownDuration) : options.longs === $Number ? new $util.LongBits(message.skinnerCooldownDuration.low >>> 0, message.skinnerCooldownDuration.high >>> 0).toNumber() : message.skinnerCooldownDuration;
            if (message.normalTriggerCount != null && $Object.hasOwnProperty.call(message, "normalTriggerCount"))
                if (typeof $BigInt !== "undefined" && options.longs === $BigInt)
                    object.normalTriggerCount = typeof message.normalTriggerCount === "number" ? $BigInt(message.normalTriggerCount) : $util.Long.fromBits(message.normalTriggerCount.low >>> 0, message.normalTriggerCount.high >>> 0, false).toBigInt();
                else if (typeof message.normalTriggerCount === "number")
                    object.normalTriggerCount = options.longs === $String ? $String(message.normalTriggerCount) : message.normalTriggerCount;
                else
                    object.normalTriggerCount = options.longs === $String ? $util.Long.prototype.toString.call(message.normalTriggerCount) : options.longs === $Number ? new $util.LongBits(message.normalTriggerCount.low >>> 0, message.normalTriggerCount.high >>> 0).toNumber() : message.normalTriggerCount;
            if (message.armorTriggerCount != null && $Object.hasOwnProperty.call(message, "armorTriggerCount"))
                if (typeof $BigInt !== "undefined" && options.longs === $BigInt)
                    object.armorTriggerCount = typeof message.armorTriggerCount === "number" ? $BigInt(message.armorTriggerCount) : $util.Long.fromBits(message.armorTriggerCount.low >>> 0, message.armorTriggerCount.high >>> 0, false).toBigInt();
                else if (typeof message.armorTriggerCount === "number")
                    object.armorTriggerCount = options.longs === $String ? $String(message.armorTriggerCount) : message.armorTriggerCount;
                else
                    object.armorTriggerCount = options.longs === $String ? $util.Long.prototype.toString.call(message.armorTriggerCount) : options.longs === $Number ? new $util.LongBits(message.armorTriggerCount.low >>> 0, message.armorTriggerCount.high >>> 0).toNumber() : message.armorTriggerCount;
            if (message.judgmentDayTriggerCount != null && $Object.hasOwnProperty.call(message, "judgmentDayTriggerCount"))
                if (typeof $BigInt !== "undefined" && options.longs === $BigInt)
                    object.judgmentDayTriggerCount = typeof message.judgmentDayTriggerCount === "number" ? $BigInt(message.judgmentDayTriggerCount) : $util.Long.fromBits(message.judgmentDayTriggerCount.low >>> 0, message.judgmentDayTriggerCount.high >>> 0, false).toBigInt();
                else if (typeof message.judgmentDayTriggerCount === "number")
                    object.judgmentDayTriggerCount = options.longs === $String ? $String(message.judgmentDayTriggerCount) : message.judgmentDayTriggerCount;
                else
                    object.judgmentDayTriggerCount = options.longs === $String ? $util.Long.prototype.toString.call(message.judgmentDayTriggerCount) : options.longs === $Number ? new $util.LongBits(message.judgmentDayTriggerCount.low >>> 0, message.judgmentDayTriggerCount.high >>> 0).toNumber() : message.judgmentDayTriggerCount;
            if (message.autoStrikeTriggerCount != null && $Object.hasOwnProperty.call(message, "autoStrikeTriggerCount"))
                if (typeof $BigInt !== "undefined" && options.longs === $BigInt)
                    object.autoStrikeTriggerCount = typeof message.autoStrikeTriggerCount === "number" ? $BigInt(message.autoStrikeTriggerCount) : $util.Long.fromBits(message.autoStrikeTriggerCount.low >>> 0, message.autoStrikeTriggerCount.high >>> 0, false).toBigInt();
                else if (typeof message.autoStrikeTriggerCount === "number")
                    object.autoStrikeTriggerCount = options.longs === $String ? $String(message.autoStrikeTriggerCount) : message.autoStrikeTriggerCount;
                else
                    object.autoStrikeTriggerCount = options.longs === $String ? $util.Long.prototype.toString.call(message.autoStrikeTriggerCount) : options.longs === $Number ? new $util.LongBits(message.autoStrikeTriggerCount.low >>> 0, message.autoStrikeTriggerCount.high >>> 0).toNumber() : message.autoStrikeTriggerCount;
            if (message.autoStrikeWindowSec != null && $Object.hasOwnProperty.call(message, "autoStrikeWindowSec"))
                if (typeof $BigInt !== "undefined" && options.longs === $BigInt)
                    object.autoStrikeWindowSec = typeof message.autoStrikeWindowSec === "number" ? $BigInt(message.autoStrikeWindowSec) : $util.Long.fromBits(message.autoStrikeWindowSec.low >>> 0, message.autoStrikeWindowSec.high >>> 0, false).toBigInt();
                else if (typeof message.autoStrikeWindowSec === "number")
                    object.autoStrikeWindowSec = options.longs === $String ? $String(message.autoStrikeWindowSec) : message.autoStrikeWindowSec;
                else
                    object.autoStrikeWindowSec = options.longs === $String ? $util.Long.prototype.toString.call(message.autoStrikeWindowSec) : options.longs === $Number ? new $util.LongBits(message.autoStrikeWindowSec.low >>> 0, message.autoStrikeWindowSec.high >>> 0).toNumber() : message.autoStrikeWindowSec;
            if (message.magicEchoTargetPart != null && $Object.hasOwnProperty.call(message, "magicEchoTargetPart"))
                object.magicEchoTargetPart = message.magicEchoTargetPart;
            if (message.magicEchoStacks != null && $Object.hasOwnProperty.call(message, "magicEchoStacks"))
                if (typeof $BigInt !== "undefined" && options.longs === $BigInt)
                    object.magicEchoStacks = typeof message.magicEchoStacks === "number" ? $BigInt(message.magicEchoStacks) : $util.Long.fromBits(message.magicEchoStacks.low >>> 0, message.magicEchoStacks.high >>> 0, false).toBigInt();
                else if (typeof message.magicEchoStacks === "number")
                    object.magicEchoStacks = options.longs === $String ? $String(message.magicEchoStacks) : message.magicEchoStacks;
                else
                    object.magicEchoStacks = options.longs === $String ? $util.Long.prototype.toString.call(message.magicEchoStacks) : options.longs === $Number ? new $util.LongBits(message.magicEchoStacks.low >>> 0, message.magicEchoStacks.high >>> 0).toNumber() : message.magicEchoStacks;
            if (message.magicEchoExpiresAt != null && $Object.hasOwnProperty.call(message, "magicEchoExpiresAt"))
                if (typeof $BigInt !== "undefined" && options.longs === $BigInt)
                    object.magicEchoExpiresAt = typeof message.magicEchoExpiresAt === "number" ? $BigInt(message.magicEchoExpiresAt) : $util.Long.fromBits(message.magicEchoExpiresAt.low >>> 0, message.magicEchoExpiresAt.high >>> 0, false).toBigInt();
                else if (typeof message.magicEchoExpiresAt === "number")
                    object.magicEchoExpiresAt = options.longs === $String ? $String(message.magicEchoExpiresAt) : message.magicEchoExpiresAt;
                else
                    object.magicEchoExpiresAt = options.longs === $String ? $util.Long.prototype.toString.call(message.magicEchoExpiresAt) : options.longs === $Number ? new $util.LongBits(message.magicEchoExpiresAt.low >>> 0, message.magicEchoExpiresAt.high >>> 0).toNumber() : message.magicEchoExpiresAt;
            if (message.magicEchoCooldownEndsAt != null && $Object.hasOwnProperty.call(message, "magicEchoCooldownEndsAt"))
                if (typeof $BigInt !== "undefined" && options.longs === $BigInt)
                    object.magicEchoCooldownEndsAt = typeof message.magicEchoCooldownEndsAt === "number" ? $BigInt(message.magicEchoCooldownEndsAt) : $util.Long.fromBits(message.magicEchoCooldownEndsAt.low >>> 0, message.magicEchoCooldownEndsAt.high >>> 0, false).toBigInt();
                else if (typeof message.magicEchoCooldownEndsAt === "number")
                    object.magicEchoCooldownEndsAt = options.longs === $String ? $String(message.magicEchoCooldownEndsAt) : message.magicEchoCooldownEndsAt;
                else
                    object.magicEchoCooldownEndsAt = options.longs === $String ? $util.Long.prototype.toString.call(message.magicEchoCooldownEndsAt) : options.longs === $Number ? new $util.LongBits(message.magicEchoCooldownEndsAt.low >>> 0, message.magicEchoCooldownEndsAt.high >>> 0).toNumber() : message.magicEchoCooldownEndsAt;
            if (message.magicEchoWindowSec != null && $Object.hasOwnProperty.call(message, "magicEchoWindowSec"))
                if (typeof $BigInt !== "undefined" && options.longs === $BigInt)
                    object.magicEchoWindowSec = typeof message.magicEchoWindowSec === "number" ? $BigInt(message.magicEchoWindowSec) : $util.Long.fromBits(message.magicEchoWindowSec.low >>> 0, message.magicEchoWindowSec.high >>> 0, false).toBigInt();
                else if (typeof message.magicEchoWindowSec === "number")
                    object.magicEchoWindowSec = options.longs === $String ? $String(message.magicEchoWindowSec) : message.magicEchoWindowSec;
                else
                    object.magicEchoWindowSec = options.longs === $String ? $util.Long.prototype.toString.call(message.magicEchoWindowSec) : options.longs === $Number ? new $util.LongBits(message.magicEchoWindowSec.low >>> 0, message.magicEchoWindowSec.high >>> 0).toNumber() : message.magicEchoWindowSec;
            if (message.magicEchoRequiredHits != null && $Object.hasOwnProperty.call(message, "magicEchoRequiredHits"))
                if (typeof $BigInt !== "undefined" && options.longs === $BigInt)
                    object.magicEchoRequiredHits = typeof message.magicEchoRequiredHits === "number" ? $BigInt(message.magicEchoRequiredHits) : $util.Long.fromBits(message.magicEchoRequiredHits.low >>> 0, message.magicEchoRequiredHits.high >>> 0, false).toBigInt();
                else if (typeof message.magicEchoRequiredHits === "number")
                    object.magicEchoRequiredHits = options.longs === $String ? $String(message.magicEchoRequiredHits) : message.magicEchoRequiredHits;
                else
                    object.magicEchoRequiredHits = options.longs === $String ? $util.Long.prototype.toString.call(message.magicEchoRequiredHits) : options.longs === $Number ? new $util.LongBits(message.magicEchoRequiredHits.low >>> 0, message.magicEchoRequiredHits.high >>> 0).toNumber() : message.magicEchoRequiredHits;
            if (message.magicEchoCooldownSec != null && $Object.hasOwnProperty.call(message, "magicEchoCooldownSec"))
                if (typeof $BigInt !== "undefined" && options.longs === $BigInt)
                    object.magicEchoCooldownSec = typeof message.magicEchoCooldownSec === "number" ? $BigInt(message.magicEchoCooldownSec) : $util.Long.fromBits(message.magicEchoCooldownSec.low >>> 0, message.magicEchoCooldownSec.high >>> 0, false).toBigInt();
                else if (typeof message.magicEchoCooldownSec === "number")
                    object.magicEchoCooldownSec = options.longs === $String ? $String(message.magicEchoCooldownSec) : message.magicEchoCooldownSec;
                else
                    object.magicEchoCooldownSec = options.longs === $String ? $util.Long.prototype.toString.call(message.magicEchoCooldownSec) : options.longs === $Number ? new $util.LongBits(message.magicEchoCooldownSec.low >>> 0, message.magicEchoCooldownSec.high >>> 0).toNumber() : message.magicEchoCooldownSec;
            if (message.magicUltimateTrigger != null && $Object.hasOwnProperty.call(message, "magicUltimateTrigger"))
                if (typeof $BigInt !== "undefined" && options.longs === $BigInt)
                    object.magicUltimateTrigger = typeof message.magicUltimateTrigger === "number" ? $BigInt(message.magicUltimateTrigger) : $util.Long.fromBits(message.magicUltimateTrigger.low >>> 0, message.magicUltimateTrigger.high >>> 0, false).toBigInt();
                else if (typeof message.magicUltimateTrigger === "number")
                    object.magicUltimateTrigger = options.longs === $String ? $String(message.magicUltimateTrigger) : message.magicUltimateTrigger;
                else
                    object.magicUltimateTrigger = options.longs === $String ? $util.Long.prototype.toString.call(message.magicUltimateTrigger) : options.longs === $Number ? new $util.LongBits(message.magicUltimateTrigger.low >>> 0, message.magicUltimateTrigger.high >>> 0).toNumber() : message.magicUltimateTrigger;
            if (message.magicUltimateCooldown != null && $Object.hasOwnProperty.call(message, "magicUltimateCooldown"))
                if (typeof $BigInt !== "undefined" && options.longs === $BigInt)
                    object.magicUltimateCooldown = typeof message.magicUltimateCooldown === "number" ? $BigInt(message.magicUltimateCooldown) : $util.Long.fromBits(message.magicUltimateCooldown.low >>> 0, message.magicUltimateCooldown.high >>> 0, false).toBigInt();
                else if (typeof message.magicUltimateCooldown === "number")
                    object.magicUltimateCooldown = options.longs === $String ? $String(message.magicUltimateCooldown) : message.magicUltimateCooldown;
                else
                    object.magicUltimateCooldown = options.longs === $String ? $util.Long.prototype.toString.call(message.magicUltimateCooldown) : options.longs === $Number ? new $util.LongBits(message.magicUltimateCooldown.low >>> 0, message.magicUltimateCooldown.high >>> 0).toNumber() : message.magicUltimateCooldown;
            if (message.magicUltimateCooldownAt != null && $Object.hasOwnProperty.call(message, "magicUltimateCooldownAt"))
                if (typeof $BigInt !== "undefined" && options.longs === $BigInt)
                    object.magicUltimateCooldownAt = typeof message.magicUltimateCooldownAt === "number" ? $BigInt(message.magicUltimateCooldownAt) : $util.Long.fromBits(message.magicUltimateCooldownAt.low >>> 0, message.magicUltimateCooldownAt.high >>> 0, false).toBigInt();
                else if (typeof message.magicUltimateCooldownAt === "number")
                    object.magicUltimateCooldownAt = options.longs === $String ? $String(message.magicUltimateCooldownAt) : message.magicUltimateCooldownAt;
                else
                    object.magicUltimateCooldownAt = options.longs === $String ? $util.Long.prototype.toString.call(message.magicUltimateCooldownAt) : options.longs === $Number ? new $util.LongBits(message.magicUltimateCooldownAt.low >>> 0, message.magicUltimateCooldownAt.high >>> 0).toNumber() : message.magicUltimateCooldownAt;
            if (message.partMagicTriggerCount && (keys2 = $Object.keys(message.partMagicTriggerCount)).length) {
                object.partMagicTriggerCount = {};
                for (let j = 0; j < keys2.length; ++j) {
                    if (keys2[j] === "__proto__")
                        $util.makeProp(object.partMagicTriggerCount, keys2[j]);
                    if (typeof $BigInt !== "undefined" && options.longs === $BigInt)
                        object.partMagicTriggerCount[keys2[j]] = typeof message.partMagicTriggerCount[keys2[j]] === "number" ? $BigInt(message.partMagicTriggerCount[keys2[j]]) : $util.Long.fromBits(message.partMagicTriggerCount[keys2[j]].low >>> 0, message.partMagicTriggerCount[keys2[j]].high >>> 0, false).toBigInt();
                    else if (typeof message.partMagicTriggerCount[keys2[j]] === "number")
                        object.partMagicTriggerCount[keys2[j]] = options.longs === $String ? $String(message.partMagicTriggerCount[keys2[j]]) : message.partMagicTriggerCount[keys2[j]];
                    else
                        object.partMagicTriggerCount[keys2[j]] = options.longs === $String ? $util.Long.prototype.toString.call(message.partMagicTriggerCount[keys2[j]]) : options.longs === $Number ? new $util.LongBits(message.partMagicTriggerCount[keys2[j]].low >>> 0, message.partMagicTriggerCount[keys2[j]].high >>> 0).toNumber() : message.partMagicTriggerCount[keys2[j]];
                }
            }
            return object;
        };

        /**
         * Converts this TalentCombatState to JSON.
         * @function toJSON
         * @memberof realtime.TalentCombatState
         * @instance
         * @returns {Object.<string,*>} JSON object
         */
        TalentCombatState.prototype.toJSON = function() {
            return TalentCombatState.toObject(this, $protobuf.util.toJSONOptions);
        };

        /**
         * Gets the type url for TalentCombatState
         * @function getTypeUrl
         * @memberof realtime.TalentCombatState
         * @static
         * @param {string} [prefix] Custom type url prefix, defaults to `"type.googleapis.com"`
         * @returns {string} The type url
         */
        TalentCombatState.getTypeUrl = function(prefix) {
            if (prefix === $undefined)
                prefix = "type.googleapis.com";
            return prefix + "/realtime.TalentCombatState";
        };

        return TalentCombatState;
    })();

    return realtime;
})();

export {
  $root as default
};
