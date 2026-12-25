/** Error thrown by `format()` when a token's context value is missing, non-finite, or invalid. */
export class FormatError extends Error {
	public readonly pattern: string;
	public readonly token: string;

	constructor(pattern: string, token: string) {
		super(
			`Cannot format pattern "${pattern}": missing or invalid context value required by token "${token}".`,
		);
		this.name = "FormatError";
		this.pattern = pattern;
		this.token = token;
	}
}
