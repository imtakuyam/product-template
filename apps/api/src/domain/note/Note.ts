export class Note {
  constructor(
    readonly id: string,
    readonly ownerId: string,
    readonly body: string,
    readonly createdAt: Date,
  ) {}

  canBeReadBy(userId: string): boolean {
    return this.ownerId === userId;
  }
}
