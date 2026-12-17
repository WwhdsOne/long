/*eslint-disable block-scoped-var, id-length, no-control-regex, no-magic-numbers, no-mixed-operators, no-prototype-builtins, no-redeclare, no-shadow, no-var, sort-vars, default-case, jsdoc/require-param*/
import $protobuf from "protobufjs/minimal.js";

// Common aliases
const $Reader = $protobuf.Reader, $Writer = $protobuf.Writer, $util = $protobuf.util;
const $Object = $util.global.Object, $undefined = $util.global.undefined, $Error = $util.global.Error, $RangeError = $util.global.RangeError;

// Exported root namespace
const $root = $protobuf.roots["default"] || ($protobuf.roots["default"] = {});

export const realtime = $root.realtime = (() => {

    /**
     * Namespace realtime.
     * @exports realtime
     * @namespace
     */
    const realtime = {};

    realtime.Battle = (function() {

        /**
         * Constructs a new Battle service.
         * @memberof realtime
         * @classdesc Represents a Battle
         * @extends $protobuf.rpc.Service
         * @constructor
         * @param {$protobuf.RPCImpl} rpcImpl RPC implementation
         * @param {boolean} [requestDelimited=false] Whether requests are length-delimited
         * @param {boolean} [responseDelimited=false] Whether responses are length-delimited
         */
        const Battle = function(rpcImpl, requestDelimited, responseDelimited) {
            $protobuf.rpc.Service.call(this, rpcImpl, requestDelimited, responseDelimited);
        };

        $Object.defineProperty(Battle.prototype = $Object.create($protobuf.rpc.Service.prototype), "constructor", { value: Battle, writable: true, enumerable: false, configurable: true });

        /**
         * Creates new Battle service using the specified rpc implementation.
         * @function create
         * @memberof realtime.Battle
         * @static
         * @param {$protobuf.RPCImpl} rpcImpl RPC implementation
         * @param {boolean} [requestDelimited=false] Whether requests are length-delimited
         * @param {boolean} [responseDelimited=false] Whether responses are length-delimited
         * @returns {Battle} RPC service. Useful where requests and/or responses are streamed.
         */
        Battle.create = function(rpcImpl, requestDelimited, responseDelimited) {
            return new this(rpcImpl, requestDelimited, responseDelimited);
        };

        /**
         * Callback as used by {@link realtime.Battle#play}.
         * @memberof realtime.Battle
         * @typedef PlayCallback
         * @type {function}
         * @param {Error|null} error Error, if any
         * @param {realtime.BattleOutput} [response] BattleOutput
         */

        /**
         * Calls Play.
         * @memberof realtime.Battle
         * @typedef Play
         * @type {{
         *   (request: realtime.IBattleInput, callback: realtime.Battle.PlayCallback): void;
         *   (request: realtime.IBattleInput): Promise<realtime.BattleOutput>;
         *   readonly name: "Play";
         *   readonly path: "/realtime.Battle/Play";
         *   readonly requestType: "BattleInput";
         *   readonly responseType: "BattleOutput";
         *   readonly requestStream: true;
         *   readonly responseStream: true;
         * }}
         */

        /**
         * Calls Play.
         * @name realtime.Battle#play
         * @type {realtime.Battle.Play}
         */
        $Object.defineProperties(Battle.prototype.play = function(request, callback) {
            return $protobuf.rpc.Service.prototype.rpcCall.call(this, Battle.prototype.play, $root.realtime.BattleInput, $root.realtime.BattleOutput, request, callback);
        }, {
            name: { value: "Play" },
            path: { value: "/realtime.Battle/Play" },
            requestType: { value: "BattleInput" },
            responseType: { value: "BattleOutput" },
            requestStream: { value: true },
            responseStream: { value: true }
        });

        return Battle;
    })();

    realtime.BattleInput = (function() {

        /**
         * Properties of a BattleInput.
         * @typedef {Object} realtime.BattleInput.$Properties
         * @property {string|null} [ticket] BattleInput ticket
         * @property {realtime.ClickRequest.$Properties|null} [click] BattleInput click
         * @property {boolean|null} [sync] BattleInput sync
         * @property {"ticket"|"click"|"sync"} [body] BattleInput body
         * @property {Array.<Uint8Array>} [$unknowns] Unknown fields preserved while decoding when enabled
         */

        /**
         * Properties of a BattleInput.
         * @memberof realtime
         * @interface IBattleInput
         * @augments realtime.BattleInput.$Properties
         * @deprecated Use realtime.BattleInput.$Properties instead.
         */

        /**
         * Narrowed shape of a BattleInput.
         * @typedef {{
         *   ticket?: string|null;
         *   click?: realtime.ClickRequest.$Shape|null;
         *   sync?: boolean|null;
         *   $unknowns?: Array.<Uint8Array>;
         * } & (
         *   ({ body?: undefined; ticket?: null; click?: null; sync?: null }|{ body?: "ticket"; ticket: string; click?: null; sync?: null }|{ body?: "click"; ticket?: null; click: realtime.ClickRequest.$Shape; sync?: null }|{ body?: "sync"; ticket?: null; click?: null; sync: boolean })
         * )} realtime.BattleInput.$Shape
         */

        /**
         * Constructs a new BattleInput.
         * @memberof realtime
         * @classdesc Represents a BattleInput.
         * @constructor
         * @param {realtime.BattleInput.$Properties=} [properties] Properties to set
         * @property {Array.<Uint8Array>} [$unknowns] Unknown fields preserved while decoding when enabled
         */
        const BattleInput = function (properties) {
            if (properties)
                for (let keys = $Object.keys(properties), i = 0; i < keys.length; ++i)
                    if (properties[keys[i]] != null && keys[i] !== "__proto__")
                        this[keys[i]] = properties[keys[i]];
        };

        /**
         * BattleInput ticket.
         * @member {string|null|undefined} ticket
         * @memberof realtime.BattleInput
         * @instance
         */
        BattleInput.prototype.ticket = null;

        /**
         * BattleInput click.
         * @member {realtime.ClickRequest.$Properties|null|undefined} click
         * @memberof realtime.BattleInput
         * @instance
         */
        BattleInput.prototype.click = null;

        /**
         * BattleInput sync.
         * @member {boolean|null|undefined} sync
         * @memberof realtime.BattleInput
         * @instance
         */
        BattleInput.prototype.sync = null;

        // OneOf field names bound to virtual getters and setters
        let $oneOfFields;

        /**
         * BattleInput body.
         * @member {"ticket"|"click"|"sync"|undefined} body
         * @memberof realtime.BattleInput
         * @instance
         */
        $Object.defineProperty(BattleInput.prototype, "body", {
            get: $util.oneOfGetter($oneOfFields = ["ticket", "click", "sync"]),
            set: $util.oneOfSetter($oneOfFields)
        });

        /**
         * Creates a new BattleInput instance using the specified properties.
         * @function create
         * @memberof realtime.BattleInput
         * @static
         * @param {realtime.BattleInput.$Properties=} [properties] Properties to set
         * @returns {realtime.BattleInput} BattleInput instance
         * @type {{
         *   (properties: realtime.BattleInput.$Shape): realtime.BattleInput & realtime.BattleInput.$Shape;
         *   (properties?: realtime.BattleInput.$Properties): realtime.BattleInput;
         * }}
         */
        BattleInput.create = function(properties) {
            return new BattleInput(properties);
        };

        /**
         * Encodes the specified BattleInput message. Does not implicitly {@link realtime.BattleInput.verify|verify} messages.
         * @function encode
         * @memberof realtime.BattleInput
         * @static
         * @param {realtime.BattleInput.$Properties} message BattleInput message or plain object to encode
         * @param {$protobuf.Writer} [writer] Writer to encode to
         * @returns {$protobuf.Writer} Writer
         */
        BattleInput.encode = function (message, writer, _depth) {
            if (!writer)
                writer = $Writer.create();
            if (_depth === $undefined)
                _depth = 0;
            if (_depth > $util.recursionLimit)
                throw $Error("max depth exceeded");
            if (message.ticket != null && $Object.hasOwnProperty.call(message, "ticket"))
                writer.uint32(/* id 1, wireType 2 =*/10).string(message.ticket);
            if (message.click != null && $Object.hasOwnProperty.call(message, "click"))
                $root.realtime.ClickRequest.encode(message.click, writer.uint32(/* id 2, wireType 2 =*/18).fork(), _depth + 1).ldelim();
            if (message.sync != null && $Object.hasOwnProperty.call(message, "sync"))
                writer.uint32(/* id 3, wireType 0 =*/24).bool(message.sync);
            if (message.$unknowns != null && $Object.hasOwnProperty.call(message, "$unknowns"))
                for (let i = 0; i < message.$unknowns.length; ++i)
                    writer.raw(message.$unknowns[i]);
            return writer;
        };

        /**
         * Decodes a BattleInput message from the specified reader or buffer.
         * @function decode
         * @memberof realtime.BattleInput
         * @static
         * @param {$protobuf.Reader|Uint8Array} reader Reader or buffer to decode from
         * @param {number} [length] Message length if known beforehand
         * @returns {realtime.BattleInput & realtime.BattleInput.$Shape} BattleInput
         * @throws {Error} If the payload is not a reader or valid buffer
         * @throws {$protobuf.util.ProtocolError} If required fields are missing
         */
        BattleInput.decode = function (reader, length, _end, _depth, _target) {
            if (!(reader instanceof $Reader))
                reader = $Reader.create(reader);
            if (_depth === $undefined)
                _depth = 0;
            if (_depth > $Reader.recursionLimit)
                throw $Error("max depth exceeded");
            let end, message;
            if (length === $undefined)
                end = reader.len;
            else {
                end = reader.pos + length;
                if (end > reader.len)
                    throw $RangeError("index out of range");
                length = reader.len;
                reader.len = end;
            }
            message = _target || new $root.realtime.BattleInput();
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
                        message.ticket = reader.stringVerify();
                        message.body = "ticket";
                        continue;
                    }
                case 2: {
                        if (wireType !== 2)
                            break;
                        message.click = $root.realtime.ClickRequest.decode(reader, reader.size(), $undefined, _depth + 1, message.click);
                        message.body = "click";
                        continue;
                    }
                case 3: {
                        if (wireType !== 0)
                            break;
                        message.sync = reader.bool();
                        message.body = "sync";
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

        return BattleInput;
    })();

    realtime.BattleOutput = (function() {

        /**
         * Properties of a BattleOutput.
         * @typedef {Object} realtime.BattleOutput.$Properties
         * @property {realtime.BattleSnapshot.$Properties|null} [snapshot] BattleOutput snapshot
         * @property {realtime.ClickAck.$Properties|null} [ack] BattleOutput ack
         * @property {realtime.BossDeltaV2.$Properties|null} [delta] BattleOutput delta
         * @property {realtime.BattleError.$Properties|null} [error] BattleOutput error
         * @property {realtime.BattleRank.$Properties|null} [rank] BattleOutput rank
         * @property {"snapshot"|"ack"|"delta"|"error"|"rank"} [body] BattleOutput body
         * @property {Array.<Uint8Array>} [$unknowns] Unknown fields preserved while decoding when enabled
         */

        /**
         * Properties of a BattleOutput.
         * @memberof realtime
         * @interface IBattleOutput
         * @augments realtime.BattleOutput.$Properties
         * @deprecated Use realtime.BattleOutput.$Properties instead.
         */

        /**
         * Narrowed shape of a BattleOutput.
         * @typedef {{
         *   snapshot?: realtime.BattleSnapshot.$Shape|null;
         *   ack?: realtime.ClickAck.$Shape|null;
         *   delta?: realtime.BossDeltaV2.$Shape|null;
         *   error?: realtime.BattleError.$Shape|null;
         *   rank?: realtime.BattleRank.$Shape|null;
         *   $unknowns?: Array.<Uint8Array>;
         * } & (
         *   ({ body?: undefined; snapshot?: null; ack?: null; delta?: null; error?: null; rank?: null }|{ body?: "snapshot"; snapshot: realtime.BattleSnapshot.$Shape; ack?: null; delta?: null; error?: null; rank?: null }|{ body?: "ack"; snapshot?: null; ack: realtime.ClickAck.$Shape; delta?: null; error?: null; rank?: null }|{ body?: "delta"; snapshot?: null; ack?: null; delta: realtime.BossDeltaV2.$Shape; error?: null; rank?: null }|{ body?: "error"; snapshot?: null; ack?: null; delta?: null; error: realtime.BattleError.$Shape; rank?: null }|{ body?: "rank"; snapshot?: null; ack?: null; delta?: null; error?: null; rank: realtime.BattleRank.$Shape })
         * )} realtime.BattleOutput.$Shape
         */

        /**
         * Constructs a new BattleOutput.
         * @memberof realtime
         * @classdesc Represents a BattleOutput.
         * @constructor
         * @param {realtime.BattleOutput.$Properties=} [properties] Properties to set
         * @property {Array.<Uint8Array>} [$unknowns] Unknown fields preserved while decoding when enabled
         */
        const BattleOutput = function (properties) {
            if (properties)
                for (let keys = $Object.keys(properties), i = 0; i < keys.length; ++i)
                    if (properties[keys[i]] != null && keys[i] !== "__proto__")
                        this[keys[i]] = properties[keys[i]];
        };

        /**
         * BattleOutput snapshot.
         * @member {realtime.BattleSnapshot.$Properties|null|undefined} snapshot
         * @memberof realtime.BattleOutput
         * @instance
         */
        BattleOutput.prototype.snapshot = null;

        /**
         * BattleOutput ack.
         * @member {realtime.ClickAck.$Properties|null|undefined} ack
         * @memberof realtime.BattleOutput
         * @instance
         */
        BattleOutput.prototype.ack = null;

        /**
         * BattleOutput delta.
         * @member {realtime.BossDeltaV2.$Properties|null|undefined} delta
         * @memberof realtime.BattleOutput
         * @instance
         */
        BattleOutput.prototype.delta = null;

        /**
         * BattleOutput error.
         * @member {realtime.BattleError.$Properties|null|undefined} error
         * @memberof realtime.BattleOutput
         * @instance
         */
        BattleOutput.prototype.error = null;

        /**
         * BattleOutput rank.
         * @member {realtime.BattleRank.$Properties|null|undefined} rank
         * @memberof realtime.BattleOutput
         * @instance
         */
        BattleOutput.prototype.rank = null;

        // OneOf field names bound to virtual getters and setters
        let $oneOfFields;

        /**
         * BattleOutput body.
         * @member {"snapshot"|"ack"|"delta"|"error"|"rank"|undefined} body
         * @memberof realtime.BattleOutput
         * @instance
         */
        $Object.defineProperty(BattleOutput.prototype, "body", {
            get: $util.oneOfGetter($oneOfFields = ["snapshot", "ack", "delta", "error", "rank"]),
            set: $util.oneOfSetter($oneOfFields)
        });

        /**
         * Creates a new BattleOutput instance using the specified properties.
         * @function create
         * @memberof realtime.BattleOutput
         * @static
         * @param {realtime.BattleOutput.$Properties=} [properties] Properties to set
         * @returns {realtime.BattleOutput} BattleOutput instance
         * @type {{
         *   (properties: realtime.BattleOutput.$Shape): realtime.BattleOutput & realtime.BattleOutput.$Shape;
         *   (properties?: realtime.BattleOutput.$Properties): realtime.BattleOutput;
         * }}
         */
        BattleOutput.create = function(properties) {
            return new BattleOutput(properties);
        };

        /**
         * Encodes the specified BattleOutput message. Does not implicitly {@link realtime.BattleOutput.verify|verify} messages.
         * @function encode
         * @memberof realtime.BattleOutput
         * @static
         * @param {realtime.BattleOutput.$Properties} message BattleOutput message or plain object to encode
         * @param {$protobuf.Writer} [writer] Writer to encode to
         * @returns {$protobuf.Writer} Writer
         */
        BattleOutput.encode = function (message, writer, _depth) {
            if (!writer)
                writer = $Writer.create();
            if (_depth === $undefined)
                _depth = 0;
            if (_depth > $util.recursionLimit)
                throw $Error("max depth exceeded");
            if (message.snapshot != null && $Object.hasOwnProperty.call(message, "snapshot"))
                $root.realtime.BattleSnapshot.encode(message.snapshot, writer.uint32(/* id 1, wireType 2 =*/10).fork(), _depth + 1).ldelim();
            if (message.ack != null && $Object.hasOwnProperty.call(message, "ack"))
                $root.realtime.ClickAck.encode(message.ack, writer.uint32(/* id 2, wireType 2 =*/18).fork(), _depth + 1).ldelim();
            if (message.delta != null && $Object.hasOwnProperty.call(message, "delta"))
                $root.realtime.BossDeltaV2.encode(message.delta, writer.uint32(/* id 3, wireType 2 =*/26).fork(), _depth + 1).ldelim();
            if (message.error != null && $Object.hasOwnProperty.call(message, "error"))
                $root.realtime.BattleError.encode(message.error, writer.uint32(/* id 4, wireType 2 =*/34).fork(), _depth + 1).ldelim();
            if (message.rank != null && $Object.hasOwnProperty.call(message, "rank"))
                $root.realtime.BattleRank.encode(message.rank, writer.uint32(/* id 5, wireType 2 =*/42).fork(), _depth + 1).ldelim();
            if (message.$unknowns != null && $Object.hasOwnProperty.call(message, "$unknowns"))
                for (let i = 0; i < message.$unknowns.length; ++i)
                    writer.raw(message.$unknowns[i]);
            return writer;
        };

        /**
         * Decodes a BattleOutput message from the specified reader or buffer.
         * @function decode
         * @memberof realtime.BattleOutput
         * @static
         * @param {$protobuf.Reader|Uint8Array} reader Reader or buffer to decode from
         * @param {number} [length] Message length if known beforehand
         * @returns {realtime.BattleOutput & realtime.BattleOutput.$Shape} BattleOutput
         * @throws {Error} If the payload is not a reader or valid buffer
         * @throws {$protobuf.util.ProtocolError} If required fields are missing
         */
        BattleOutput.decode = function (reader, length, _end, _depth, _target) {
            if (!(reader instanceof $Reader))
                reader = $Reader.create(reader);
            if (_depth === $undefined)
                _depth = 0;
            if (_depth > $Reader.recursionLimit)
                throw $Error("max depth exceeded");
            let end, message;
            if (length === $undefined)
                end = reader.len;
            else {
                end = reader.pos + length;
                if (end > reader.len)
                    throw $RangeError("index out of range");
                length = reader.len;
                reader.len = end;
            }
            message = _target || new $root.realtime.BattleOutput();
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
                        message.snapshot = $root.realtime.BattleSnapshot.decode(reader, reader.size(), $undefined, _depth + 1, message.snapshot);
                        message.body = "snapshot";
                        continue;
                    }
                case 2: {
                        if (wireType !== 2)
                            break;
                        message.ack = $root.realtime.ClickAck.decode(reader, reader.size(), $undefined, _depth + 1, message.ack);
                        message.body = "ack";
                        continue;
                    }
                case 3: {
                        if (wireType !== 2)
                            break;
                        message.delta = $root.realtime.BossDeltaV2.decode(reader, reader.size(), $undefined, _depth + 1, message.delta);
                        message.body = "delta";
                        continue;
                    }
                case 4: {
                        if (wireType !== 2)
                            break;
                        message.error = $root.realtime.BattleError.decode(reader, reader.size(), $undefined, _depth + 1, message.error);
                        message.body = "error";
                        continue;
                    }
                case 5: {
                        if (wireType !== 2)
                            break;
                        message.rank = $root.realtime.BattleRank.decode(reader, reader.size(), $undefined, _depth + 1, message.rank);
                        message.body = "rank";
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

        return BattleOutput;
    })();

    realtime.BattleRank = (function() {

        /**
         * Properties of a BattleRank.
         * @typedef {Object} realtime.BattleRank.$Properties
         * @property {Array.<realtime.BossLeaderboardEntry.$Properties>|null} [entries] BattleRank entries
         * @property {number|null} [count] BattleRank count
         * @property {Array.<Uint8Array>} [$unknowns] Unknown fields preserved while decoding when enabled
         */

        /**
         * Properties of a BattleRank.
         * @memberof realtime
         * @interface IBattleRank
         * @augments realtime.BattleRank.$Properties
         * @deprecated Use realtime.BattleRank.$Properties instead.
         */

        /**
         * Shape of a BattleRank.
         * @typedef {realtime.BattleRank.$Properties} realtime.BattleRank.$Shape
         */

        /**
         * Constructs a new BattleRank.
         * @memberof realtime
         * @classdesc Represents a BattleRank.
         * @constructor
         * @param {realtime.BattleRank.$Properties=} [properties] Properties to set
         * @property {Array.<Uint8Array>} [$unknowns] Unknown fields preserved while decoding when enabled
         */
        const BattleRank = function (properties) {
            this.entries = [];
            if (properties)
                for (let keys = $Object.keys(properties), i = 0; i < keys.length; ++i)
                    if (properties[keys[i]] != null && keys[i] !== "__proto__")
                        this[keys[i]] = properties[keys[i]];
        };

        /**
         * BattleRank entries.
         * @member {Array.<realtime.BossLeaderboardEntry.$Properties>} entries
         * @memberof realtime.BattleRank
         * @instance
         */
        BattleRank.prototype.entries = $util.emptyArray;

        /**
         * BattleRank count.
         * @member {number} count
         * @memberof realtime.BattleRank
         * @instance
         */
        BattleRank.prototype.count = 0;

        /**
         * Creates a new BattleRank instance using the specified properties.
         * @function create
         * @memberof realtime.BattleRank
         * @static
         * @param {realtime.BattleRank.$Properties=} [properties] Properties to set
         * @returns {realtime.BattleRank} BattleRank instance
         * @type {{
         *   (properties: realtime.BattleRank.$Shape): realtime.BattleRank & realtime.BattleRank.$Shape;
         *   (properties?: realtime.BattleRank.$Properties): realtime.BattleRank;
         * }}
         */
        BattleRank.create = function(properties) {
            return new BattleRank(properties);
        };

        /**
         * Encodes the specified BattleRank message. Does not implicitly {@link realtime.BattleRank.verify|verify} messages.
         * @function encode
         * @memberof realtime.BattleRank
         * @static
         * @param {realtime.BattleRank.$Properties} message BattleRank message or plain object to encode
         * @param {$protobuf.Writer} [writer] Writer to encode to
         * @returns {$protobuf.Writer} Writer
         */
        BattleRank.encode = function (message, writer, _depth) {
            if (!writer)
                writer = $Writer.create();
            if (_depth === $undefined)
                _depth = 0;
            if (_depth > $util.recursionLimit)
                throw $Error("max depth exceeded");
            if (message.entries != null && message.entries.length)
                for (let i = 0; i < message.entries.length; ++i)
                    $root.realtime.BossLeaderboardEntry.encode(message.entries[i], writer.uint32(/* id 1, wireType 2 =*/10).fork(), _depth + 1).ldelim();
            if (message.count != null && $Object.hasOwnProperty.call(message, "count") && message.count !== 0)
                writer.uint32(/* id 2, wireType 0 =*/16).int32(message.count);
            if (message.$unknowns != null && $Object.hasOwnProperty.call(message, "$unknowns"))
                for (let i = 0; i < message.$unknowns.length; ++i)
                    writer.raw(message.$unknowns[i]);
            return writer;
        };

        /**
         * Decodes a BattleRank message from the specified reader or buffer.
         * @function decode
         * @memberof realtime.BattleRank
         * @static
         * @param {$protobuf.Reader|Uint8Array} reader Reader or buffer to decode from
         * @param {number} [length] Message length if known beforehand
         * @returns {realtime.BattleRank & realtime.BattleRank.$Shape} BattleRank
         * @throws {Error} If the payload is not a reader or valid buffer
         * @throws {$protobuf.util.ProtocolError} If required fields are missing
         */
        BattleRank.decode = function (reader, length, _end, _depth, _target) {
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
            message = _target || new $root.realtime.BattleRank();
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
                        if (!(message.entries && message.entries.length))
                            message.entries = [];
                        message.entries.push($root.realtime.BossLeaderboardEntry.decode(reader, reader.size(), $undefined, _depth + 1));
                        continue;
                    }
                case 2: {
                        if (wireType !== 0)
                            break;
                        if (value = reader.int32())
                            message.count = value;
                        else
                            delete message.count;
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

        return BattleRank;
    })();

    realtime.BattleSnapshot = (function() {

        /**
         * Properties of a BattleSnapshot.
         * @typedef {Object} realtime.BattleSnapshot.$Properties
         * @property {string|null} [sessionId] BattleSnapshot sessionId
         * @property {number|Long|null} [serverTime] BattleSnapshot serverTime
         * @property {number|Long|null} [bossVersion] BattleSnapshot bossVersion
         * @property {number|Long|null} [acceptedSeq] BattleSnapshot acceptedSeq
         * @property {number|Long|null} [committedSeq] BattleSnapshot committedSeq
         * @property {number|Long|null} [epoch] BattleSnapshot epoch
         * @property {realtime.BossStatic.$Properties|null} [bossStatic] BattleSnapshot bossStatic
         * @property {realtime.BossRuntime.$Properties|null} [bossRuntime] BattleSnapshot bossRuntime
         * @property {realtime.UserStats.$Properties|null} [userStats] BattleSnapshot userStats
         * @property {realtime.BossUserStats.$Properties|null} [myBossStats] BattleSnapshot myBossStats
         * @property {realtime.TalentCombatState.$Properties|null} [talentCombatState] BattleSnapshot talentCombatState
         * @property {number|Long|null} [comboCount] BattleSnapshot comboCount
         * @property {number|Long|null} [comboRemainingMs] BattleSnapshot comboRemainingMs
         * @property {Array.<Uint8Array>} [$unknowns] Unknown fields preserved while decoding when enabled
         */

        /**
         * Properties of a BattleSnapshot.
         * @memberof realtime
         * @interface IBattleSnapshot
         * @augments realtime.BattleSnapshot.$Properties
         * @deprecated Use realtime.BattleSnapshot.$Properties instead.
         */

        /**
         * Shape of a BattleSnapshot.
         * @typedef {realtime.BattleSnapshot.$Properties} realtime.BattleSnapshot.$Shape
         */

        /**
         * Constructs a new BattleSnapshot.
         * @memberof realtime
         * @classdesc Represents a BattleSnapshot.
         * @constructor
         * @param {realtime.BattleSnapshot.$Properties=} [properties] Properties to set
         * @property {Array.<Uint8Array>} [$unknowns] Unknown fields preserved while decoding when enabled
         */
        const BattleSnapshot = function (properties) {
            if (properties)
                for (let keys = $Object.keys(properties), i = 0; i < keys.length; ++i)
                    if (properties[keys[i]] != null && keys[i] !== "__proto__")
                        this[keys[i]] = properties[keys[i]];
        };

        /**
         * BattleSnapshot sessionId.
         * @member {string} sessionId
         * @memberof realtime.BattleSnapshot
         * @instance
         */
        BattleSnapshot.prototype.sessionId = "";

        /**
         * BattleSnapshot serverTime.
         * @member {number|Long} serverTime
         * @memberof realtime.BattleSnapshot
         * @instance
         */
        BattleSnapshot.prototype.serverTime = $util.Long ? $util.Long.fromBits(0,0,false) : 0;

        /**
         * BattleSnapshot bossVersion.
         * @member {number|Long} bossVersion
         * @memberof realtime.BattleSnapshot
         * @instance
         */
        BattleSnapshot.prototype.bossVersion = $util.Long ? $util.Long.fromBits(0,0,false) : 0;

        /**
         * BattleSnapshot acceptedSeq.
         * @member {number|Long} acceptedSeq
         * @memberof realtime.BattleSnapshot
         * @instance
         */
        BattleSnapshot.prototype.acceptedSeq = $util.Long ? $util.Long.fromBits(0,0,false) : 0;

        /**
         * BattleSnapshot committedSeq.
         * @member {number|Long} committedSeq
         * @memberof realtime.BattleSnapshot
         * @instance
         */
        BattleSnapshot.prototype.committedSeq = $util.Long ? $util.Long.fromBits(0,0,false) : 0;

        /**
         * BattleSnapshot epoch.
         * @member {number|Long} epoch
         * @memberof realtime.BattleSnapshot
         * @instance
         */
        BattleSnapshot.prototype.epoch = $util.Long ? $util.Long.fromBits(0,0,false) : 0;

        /**
         * BattleSnapshot bossStatic.
         * @member {realtime.BossStatic.$Properties|null|undefined} bossStatic
         * @memberof realtime.BattleSnapshot
         * @instance
         */
        BattleSnapshot.prototype.bossStatic = null;

        /**
         * BattleSnapshot bossRuntime.
         * @member {realtime.BossRuntime.$Properties|null|undefined} bossRuntime
         * @memberof realtime.BattleSnapshot
         * @instance
         */
        BattleSnapshot.prototype.bossRuntime = null;

        /**
         * BattleSnapshot userStats.
         * @member {realtime.UserStats.$Properties|null|undefined} userStats
         * @memberof realtime.BattleSnapshot
         * @instance
         */
        BattleSnapshot.prototype.userStats = null;

        /**
         * BattleSnapshot myBossStats.
         * @member {realtime.BossUserStats.$Properties|null|undefined} myBossStats
         * @memberof realtime.BattleSnapshot
         * @instance
         */
        BattleSnapshot.prototype.myBossStats = null;

        /**
         * BattleSnapshot talentCombatState.
         * @member {realtime.TalentCombatState.$Properties|null|undefined} talentCombatState
         * @memberof realtime.BattleSnapshot
         * @instance
         */
        BattleSnapshot.prototype.talentCombatState = null;

        /**
         * BattleSnapshot comboCount.
         * @member {number|Long} comboCount
         * @memberof realtime.BattleSnapshot
         * @instance
         */
        BattleSnapshot.prototype.comboCount = $util.Long ? $util.Long.fromBits(0,0,false) : 0;

        /**
         * BattleSnapshot comboRemainingMs.
         * @member {number|Long} comboRemainingMs
         * @memberof realtime.BattleSnapshot
         * @instance
         */
        BattleSnapshot.prototype.comboRemainingMs = $util.Long ? $util.Long.fromBits(0,0,false) : 0;

        /**
         * Creates a new BattleSnapshot instance using the specified properties.
         * @function create
         * @memberof realtime.BattleSnapshot
         * @static
         * @param {realtime.BattleSnapshot.$Properties=} [properties] Properties to set
         * @returns {realtime.BattleSnapshot} BattleSnapshot instance
         * @type {{
         *   (properties: realtime.BattleSnapshot.$Shape): realtime.BattleSnapshot & realtime.BattleSnapshot.$Shape;
         *   (properties?: realtime.BattleSnapshot.$Properties): realtime.BattleSnapshot;
         * }}
         */
        BattleSnapshot.create = function(properties) {
            return new BattleSnapshot(properties);
        };

        /**
         * Encodes the specified BattleSnapshot message. Does not implicitly {@link realtime.BattleSnapshot.verify|verify} messages.
         * @function encode
         * @memberof realtime.BattleSnapshot
         * @static
         * @param {realtime.BattleSnapshot.$Properties} message BattleSnapshot message or plain object to encode
         * @param {$protobuf.Writer} [writer] Writer to encode to
         * @returns {$protobuf.Writer} Writer
         */
        BattleSnapshot.encode = function (message, writer, _depth) {
            if (!writer)
                writer = $Writer.create();
            if (_depth === $undefined)
                _depth = 0;
            if (_depth > $util.recursionLimit)
                throw $Error("max depth exceeded");
            if (message.sessionId != null && $Object.hasOwnProperty.call(message, "sessionId") && message.sessionId !== "")
                writer.uint32(/* id 1, wireType 2 =*/10).string(message.sessionId);
            if (message.serverTime != null && $Object.hasOwnProperty.call(message, "serverTime") && (typeof message.serverTime === "object" ? message.serverTime.low || message.serverTime.high : message.serverTime !== 0))
                writer.uint32(/* id 2, wireType 0 =*/16).int64(message.serverTime);
            if (message.bossVersion != null && $Object.hasOwnProperty.call(message, "bossVersion") && (typeof message.bossVersion === "object" ? message.bossVersion.low || message.bossVersion.high : message.bossVersion !== 0))
                writer.uint32(/* id 3, wireType 0 =*/24).int64(message.bossVersion);
            if (message.acceptedSeq != null && $Object.hasOwnProperty.call(message, "acceptedSeq") && (typeof message.acceptedSeq === "object" ? message.acceptedSeq.low || message.acceptedSeq.high : message.acceptedSeq !== 0))
                writer.uint32(/* id 4, wireType 0 =*/32).int64(message.acceptedSeq);
            if (message.committedSeq != null && $Object.hasOwnProperty.call(message, "committedSeq") && (typeof message.committedSeq === "object" ? message.committedSeq.low || message.committedSeq.high : message.committedSeq !== 0))
                writer.uint32(/* id 5, wireType 0 =*/40).int64(message.committedSeq);
            if (message.epoch != null && $Object.hasOwnProperty.call(message, "epoch") && (typeof message.epoch === "object" ? message.epoch.low || message.epoch.high : message.epoch !== 0))
                writer.uint32(/* id 6, wireType 0 =*/48).int64(message.epoch);
            if (message.bossStatic != null && $Object.hasOwnProperty.call(message, "bossStatic"))
                $root.realtime.BossStatic.encode(message.bossStatic, writer.uint32(/* id 7, wireType 2 =*/58).fork(), _depth + 1).ldelim();
            if (message.bossRuntime != null && $Object.hasOwnProperty.call(message, "bossRuntime"))
                $root.realtime.BossRuntime.encode(message.bossRuntime, writer.uint32(/* id 8, wireType 2 =*/66).fork(), _depth + 1).ldelim();
            if (message.userStats != null && $Object.hasOwnProperty.call(message, "userStats"))
                $root.realtime.UserStats.encode(message.userStats, writer.uint32(/* id 9, wireType 2 =*/74).fork(), _depth + 1).ldelim();
            if (message.myBossStats != null && $Object.hasOwnProperty.call(message, "myBossStats"))
                $root.realtime.BossUserStats.encode(message.myBossStats, writer.uint32(/* id 10, wireType 2 =*/82).fork(), _depth + 1).ldelim();
            if (message.talentCombatState != null && $Object.hasOwnProperty.call(message, "talentCombatState"))
                $root.realtime.TalentCombatState.encode(message.talentCombatState, writer.uint32(/* id 11, wireType 2 =*/90).fork(), _depth + 1).ldelim();
            if (message.comboCount != null && $Object.hasOwnProperty.call(message, "comboCount") && (typeof message.comboCount === "object" ? message.comboCount.low || message.comboCount.high : message.comboCount !== 0))
                writer.uint32(/* id 12, wireType 0 =*/96).int64(message.comboCount);
            if (message.comboRemainingMs != null && $Object.hasOwnProperty.call(message, "comboRemainingMs") && (typeof message.comboRemainingMs === "object" ? message.comboRemainingMs.low || message.comboRemainingMs.high : message.comboRemainingMs !== 0))
                writer.uint32(/* id 13, wireType 0 =*/104).int64(message.comboRemainingMs);
            if (message.$unknowns != null && $Object.hasOwnProperty.call(message, "$unknowns"))
                for (let i = 0; i < message.$unknowns.length; ++i)
                    writer.raw(message.$unknowns[i]);
            return writer;
        };

        /**
         * Decodes a BattleSnapshot message from the specified reader or buffer.
         * @function decode
         * @memberof realtime.BattleSnapshot
         * @static
         * @param {$protobuf.Reader|Uint8Array} reader Reader or buffer to decode from
         * @param {number} [length] Message length if known beforehand
         * @returns {realtime.BattleSnapshot & realtime.BattleSnapshot.$Shape} BattleSnapshot
         * @throws {Error} If the payload is not a reader or valid buffer
         * @throws {$protobuf.util.ProtocolError} If required fields are missing
         */
        BattleSnapshot.decode = function (reader, length, _end, _depth, _target) {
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
            message = _target || new $root.realtime.BattleSnapshot();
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
                            message.sessionId = value;
                        else
                            delete message.sessionId;
                        continue;
                    }
                case 2: {
                        if (wireType !== 0)
                            break;
                        if (typeof (value = reader.int64()) === "object" ? value.low || value.high : value !== 0)
                            message.serverTime = value;
                        else
                            delete message.serverTime;
                        continue;
                    }
                case 3: {
                        if (wireType !== 0)
                            break;
                        if (typeof (value = reader.int64()) === "object" ? value.low || value.high : value !== 0)
                            message.bossVersion = value;
                        else
                            delete message.bossVersion;
                        continue;
                    }
                case 4: {
                        if (wireType !== 0)
                            break;
                        if (typeof (value = reader.int64()) === "object" ? value.low || value.high : value !== 0)
                            message.acceptedSeq = value;
                        else
                            delete message.acceptedSeq;
                        continue;
                    }
                case 5: {
                        if (wireType !== 0)
                            break;
                        if (typeof (value = reader.int64()) === "object" ? value.low || value.high : value !== 0)
                            message.committedSeq = value;
                        else
                            delete message.committedSeq;
                        continue;
                    }
                case 6: {
                        if (wireType !== 0)
                            break;
                        if (typeof (value = reader.int64()) === "object" ? value.low || value.high : value !== 0)
                            message.epoch = value;
                        else
                            delete message.epoch;
                        continue;
                    }
                case 7: {
                        if (wireType !== 2)
                            break;
                        message.bossStatic = $root.realtime.BossStatic.decode(reader, reader.size(), $undefined, _depth + 1, message.bossStatic);
                        continue;
                    }
                case 8: {
                        if (wireType !== 2)
                            break;
                        message.bossRuntime = $root.realtime.BossRuntime.decode(reader, reader.size(), $undefined, _depth + 1, message.bossRuntime);
                        continue;
                    }
                case 9: {
                        if (wireType !== 2)
                            break;
                        message.userStats = $root.realtime.UserStats.decode(reader, reader.size(), $undefined, _depth + 1, message.userStats);
                        continue;
                    }
                case 10: {
                        if (wireType !== 2)
                            break;
                        message.myBossStats = $root.realtime.BossUserStats.decode(reader, reader.size(), $undefined, _depth + 1, message.myBossStats);
                        continue;
                    }
                case 11: {
                        if (wireType !== 2)
                            break;
                        message.talentCombatState = $root.realtime.TalentCombatState.decode(reader, reader.size(), $undefined, _depth + 1, message.talentCombatState);
                        continue;
                    }
                case 12: {
                        if (wireType !== 0)
                            break;
                        if (typeof (value = reader.int64()) === "object" ? value.low || value.high : value !== 0)
                            message.comboCount = value;
                        else
                            delete message.comboCount;
                        continue;
                    }
                case 13: {
                        if (wireType !== 0)
                            break;
                        if (typeof (value = reader.int64()) === "object" ? value.low || value.high : value !== 0)
                            message.comboRemainingMs = value;
                        else
                            delete message.comboRemainingMs;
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

        return BattleSnapshot;
    })();

    realtime.BattleError = (function() {

        /**
         * Properties of a BattleError.
         * @typedef {Object} realtime.BattleError.$Properties
         * @property {string|null} [commandId] BattleError commandId
         * @property {string|null} [code] BattleError code
         * @property {string|null} [message] BattleError message
         * @property {Array.<Uint8Array>} [$unknowns] Unknown fields preserved while decoding when enabled
         */

        /**
         * Properties of a BattleError.
         * @memberof realtime
         * @interface IBattleError
         * @augments realtime.BattleError.$Properties
         * @deprecated Use realtime.BattleError.$Properties instead.
         */

        /**
         * Shape of a BattleError.
         * @typedef {realtime.BattleError.$Properties} realtime.BattleError.$Shape
         */

        /**
         * Constructs a new BattleError.
         * @memberof realtime
         * @classdesc Represents a BattleError.
         * @constructor
         * @param {realtime.BattleError.$Properties=} [properties] Properties to set
         * @property {Array.<Uint8Array>} [$unknowns] Unknown fields preserved while decoding when enabled
         */
        const BattleError = function (properties) {
            if (properties)
                for (let keys = $Object.keys(properties), i = 0; i < keys.length; ++i)
                    if (properties[keys[i]] != null && keys[i] !== "__proto__")
                        this[keys[i]] = properties[keys[i]];
        };

        /**
         * BattleError commandId.
         * @member {string} commandId
         * @memberof realtime.BattleError
         * @instance
         */
        BattleError.prototype.commandId = "";

        /**
         * BattleError code.
         * @member {string} code
         * @memberof realtime.BattleError
         * @instance
         */
        BattleError.prototype.code = "";

        /**
         * BattleError message.
         * @member {string} message
         * @memberof realtime.BattleError
         * @instance
         */
        BattleError.prototype.message = "";

        /**
         * Creates a new BattleError instance using the specified properties.
         * @function create
         * @memberof realtime.BattleError
         * @static
         * @param {realtime.BattleError.$Properties=} [properties] Properties to set
         * @returns {realtime.BattleError} BattleError instance
         * @type {{
         *   (properties: realtime.BattleError.$Shape): realtime.BattleError & realtime.BattleError.$Shape;
         *   (properties?: realtime.BattleError.$Properties): realtime.BattleError;
         * }}
         */
        BattleError.create = function(properties) {
            return new BattleError(properties);
        };

        /**
         * Encodes the specified BattleError message. Does not implicitly {@link realtime.BattleError.verify|verify} messages.
         * @function encode
         * @memberof realtime.BattleError
         * @static
         * @param {realtime.BattleError.$Properties} message BattleError message or plain object to encode
         * @param {$protobuf.Writer} [writer] Writer to encode to
         * @returns {$protobuf.Writer} Writer
         */
        BattleError.encode = function (message, writer, _depth) {
            if (!writer)
                writer = $Writer.create();
            if (_depth === $undefined)
                _depth = 0;
            if (_depth > $util.recursionLimit)
                throw $Error("max depth exceeded");
            if (message.commandId != null && $Object.hasOwnProperty.call(message, "commandId") && message.commandId !== "")
                writer.uint32(/* id 1, wireType 2 =*/10).string(message.commandId);
            if (message.code != null && $Object.hasOwnProperty.call(message, "code") && message.code !== "")
                writer.uint32(/* id 2, wireType 2 =*/18).string(message.code);
            if (message.message != null && $Object.hasOwnProperty.call(message, "message") && message.message !== "")
                writer.uint32(/* id 3, wireType 2 =*/26).string(message.message);
            if (message.$unknowns != null && $Object.hasOwnProperty.call(message, "$unknowns"))
                for (let i = 0; i < message.$unknowns.length; ++i)
                    writer.raw(message.$unknowns[i]);
            return writer;
        };

        /**
         * Decodes a BattleError message from the specified reader or buffer.
         * @function decode
         * @memberof realtime.BattleError
         * @static
         * @param {$protobuf.Reader|Uint8Array} reader Reader or buffer to decode from
         * @param {number} [length] Message length if known beforehand
         * @returns {realtime.BattleError & realtime.BattleError.$Shape} BattleError
         * @throws {Error} If the payload is not a reader or valid buffer
         * @throws {$protobuf.util.ProtocolError} If required fields are missing
         */
        BattleError.decode = function (reader, length, _end, _depth, _target) {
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
            message = _target || new $root.realtime.BattleError();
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
                            message.commandId = value;
                        else
                            delete message.commandId;
                        continue;
                    }
                case 2: {
                        if (wireType !== 2)
                            break;
                        if ((value = reader.stringVerify()).length)
                            message.code = value;
                        else
                            delete message.code;
                        continue;
                    }
                case 3: {
                        if (wireType !== 2)
                            break;
                        if ((value = reader.stringVerify()).length)
                            message.message = value;
                        else
                            delete message.message;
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

        return BattleError;
    })();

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
         * @property {number|Long|null} [acceptedSeq] ClickAck acceptedSeq
         * @property {number|Long|null} [committedSeq] ClickAck committedSeq
         * @property {number|Long|null} [epoch] ClickAck epoch
         * @property {number|Long|null} [comboCount] ClickAck comboCount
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
         * ClickAck acceptedSeq.
         * @member {number|Long|null|undefined} acceptedSeq
         * @memberof realtime.ClickAck
         * @instance
         */
        ClickAck.prototype.acceptedSeq = null;

        /**
         * ClickAck committedSeq.
         * @member {number|Long|null|undefined} committedSeq
         * @memberof realtime.ClickAck
         * @instance
         */
        ClickAck.prototype.committedSeq = null;

        /**
         * ClickAck epoch.
         * @member {number|Long|null|undefined} epoch
         * @memberof realtime.ClickAck
         * @instance
         */
        ClickAck.prototype.epoch = null;

        /**
         * ClickAck comboCount.
         * @member {number|Long|null|undefined} comboCount
         * @memberof realtime.ClickAck
         * @instance
         */
        ClickAck.prototype.comboCount = null;

        // OneOf field names bound to virtual getters and setters
        let $oneOfFields;

        // Virtual OneOf for proto3 optional field
        $Object.defineProperty(ClickAck.prototype, "_acceptedSeq", {
            get: $util.oneOfGetter($oneOfFields = ["acceptedSeq"]),
            set: $util.oneOfSetter($oneOfFields)
        });

        // Virtual OneOf for proto3 optional field
        $Object.defineProperty(ClickAck.prototype, "_committedSeq", {
            get: $util.oneOfGetter($oneOfFields = ["committedSeq"]),
            set: $util.oneOfSetter($oneOfFields)
        });

        // Virtual OneOf for proto3 optional field
        $Object.defineProperty(ClickAck.prototype, "_epoch", {
            get: $util.oneOfGetter($oneOfFields = ["epoch"]),
            set: $util.oneOfSetter($oneOfFields)
        });

        // Virtual OneOf for proto3 optional field
        $Object.defineProperty(ClickAck.prototype, "_comboCount", {
            get: $util.oneOfGetter($oneOfFields = ["comboCount"]),
            set: $util.oneOfSetter($oneOfFields)
        });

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
            if (message.acceptedSeq != null && $Object.hasOwnProperty.call(message, "acceptedSeq"))
                writer.uint32(/* id 14, wireType 0 =*/112).int64(message.acceptedSeq);
            if (message.committedSeq != null && $Object.hasOwnProperty.call(message, "committedSeq"))
                writer.uint32(/* id 15, wireType 0 =*/120).int64(message.committedSeq);
            if (message.epoch != null && $Object.hasOwnProperty.call(message, "epoch"))
                writer.uint32(/* id 16, wireType 0 =*/128).int64(message.epoch);
            if (message.comboCount != null && $Object.hasOwnProperty.call(message, "comboCount"))
                writer.uint32(/* id 17, wireType 0 =*/136).int64(message.comboCount);
            if (message.$unknowns != null && $Object.hasOwnProperty.call(message, "$unknowns"))
                for (let i = 0; i < message.$unknowns.length; ++i)
                    writer.raw(message.$unknowns[i]);
            return writer;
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
                case 14: {
                        if (wireType !== 0)
                            break;
                        message.acceptedSeq = reader.int64();
                        message._acceptedSeq = "acceptedSeq";
                        continue;
                    }
                case 15: {
                        if (wireType !== 0)
                            break;
                        message.committedSeq = reader.int64();
                        message._committedSeq = "committedSeq";
                        continue;
                    }
                case 16: {
                        if (wireType !== 0)
                            break;
                        message.epoch = reader.int64();
                        message._epoch = "epoch";
                        continue;
                    }
                case 17: {
                        if (wireType !== 0)
                            break;
                        message.comboCount = reader.int64();
                        message._comboCount = "comboCount";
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
         * @property {number|Long|null} [acceptedSeq] BossDeltaV2 acceptedSeq
         * @property {number|Long|null} [committedSeq] BossDeltaV2 committedSeq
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
         * BossDeltaV2 acceptedSeq.
         * @member {number|Long|null|undefined} acceptedSeq
         * @memberof realtime.BossDeltaV2
         * @instance
         */
        BossDeltaV2.prototype.acceptedSeq = null;

        /**
         * BossDeltaV2 committedSeq.
         * @member {number|Long|null|undefined} committedSeq
         * @memberof realtime.BossDeltaV2
         * @instance
         */
        BossDeltaV2.prototype.committedSeq = null;

        // OneOf field names bound to virtual getters and setters
        let $oneOfFields;

        // Virtual OneOf for proto3 optional field
        $Object.defineProperty(BossDeltaV2.prototype, "_acceptedSeq", {
            get: $util.oneOfGetter($oneOfFields = ["acceptedSeq"]),
            set: $util.oneOfSetter($oneOfFields)
        });

        // Virtual OneOf for proto3 optional field
        $Object.defineProperty(BossDeltaV2.prototype, "_committedSeq", {
            get: $util.oneOfGetter($oneOfFields = ["committedSeq"]),
            set: $util.oneOfSetter($oneOfFields)
        });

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
            if (message.acceptedSeq != null && $Object.hasOwnProperty.call(message, "acceptedSeq"))
                writer.uint32(/* id 9, wireType 0 =*/72).int64(message.acceptedSeq);
            if (message.committedSeq != null && $Object.hasOwnProperty.call(message, "committedSeq"))
                writer.uint32(/* id 10, wireType 0 =*/80).int64(message.committedSeq);
            if (message.$unknowns != null && $Object.hasOwnProperty.call(message, "$unknowns"))
                for (let i = 0; i < message.$unknowns.length; ++i)
                    writer.raw(message.$unknowns[i]);
            return writer;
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
                case 9: {
                        if (wireType !== 0)
                            break;
                        message.acceptedSeq = reader.int64();
                        message._acceptedSeq = "acceptedSeq";
                        continue;
                    }
                case 10: {
                        if (wireType !== 0)
                            break;
                        message.committedSeq = reader.int64();
                        message._committedSeq = "committedSeq";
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

        return TalentCombatState;
    })();

    return realtime;
})();

export {
  $root as default
};
