import { GraphQLSchema, GraphQLString, GraphQLObjectType } from 'graphql';
import Fastify from 'fastify';
import mercurius from 'mercurius';

const schema = new GraphQLSchema({
  query: new GraphQLObjectType({
    name: 'Query',
    fields: {
      _: {
        type: GraphQLString,
        resolve: () => '_',
      },
    },
  }),
});

const app = Fastify();

app.register(mercurius, {
  schema,
  additionalRouteOptions: {
    async preValidation({ body }) {
      // mercurius only accepts objects for extensions, but null means omitted
      if (body?.extensions === null) delete body.extensions;
    },
  },
});

app.listen({ port: parseInt(process.env.PORT || '') });
