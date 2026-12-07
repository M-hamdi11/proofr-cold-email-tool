import { Model, HydratedDocument } from 'mongoose';

export abstract class BaseRepository<T> {
  constructor(protected readonly model: Model<T>) { }

  create(data: Partial<T>): Promise<HydratedDocument<T>> {
    return this.model.create(data) as unknown as Promise<HydratedDocument<T>>;
  }

  findById(id: string) {
    return this.model.findById(id).exec();
  }

  findOne(filter: Record<string, any>) {
    return this.model.findOne(filter).exec();
  }

  find(filter: Record<string, any> = {}) {
    return this.model.find(filter).exec();
  }

  updateById(id: string, update: Record<string, any>) {
    return this.model.findByIdAndUpdate(id, update, { returnDocument: 'after' }).exec();
  }
  deleteById(id: string) {
    return this.model.findByIdAndDelete(id).exec();
  }
}