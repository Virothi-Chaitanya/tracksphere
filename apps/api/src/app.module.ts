import { Module } from "@nestjs/common";

/**
 * TrackSphere NestJS Backend API scaffold.
 * Production deployment pairs this service with PostgreSQL+PostGIS (packages/database),
 * Redis + BullMQ workers, private S3 storage, FCM push alerts, Razorpay/Stripe verified
 * webhook handlers, and WebRTC signaling for approved remote assistance sessions.
 */
@Module({
  imports: [],
  controllers: [],
  providers: [],
})
export class AppModule {}
