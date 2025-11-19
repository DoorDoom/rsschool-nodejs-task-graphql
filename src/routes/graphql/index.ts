import { FastifyPluginAsyncTypebox } from '@fastify/type-provider-typebox';
import { createGqlResponseSchema, gqlResponseSchema } from './schemas.js';
import { graphql, GraphQLObjectType, GraphQLSchema, GraphQLString } from 'graphql';
import { resolve } from 'path';

const schema = new GraphQLSchema({
  query: new GraphQLObjectType({
    name: 'RootQuery',

    fields: {
      testString: {
        type: GraphQLString,
        args: {
          name: { type: GraphQLString },
        },
        resolve: async (_, args) => {
          return `Hello, ${args.name} !`;
        },
      },
    },
  }),
});

const plugin: FastifyPluginAsyncTypebox = async (fastify) => {
  const { prisma } = fastify;

  fastify.route({
    url: '/',
    method: 'POST',
    schema: {
      ...createGqlResponseSchema,
      response: {
        200: gqlResponseSchema,
      },
    },
    async handler(req) {
      const { query, variables } = req.body;
      console.log(variables);

      const result = await graphql({
        schema,
        source: query,
        variableValues: variables,
      });

      return result;
    },
  });
};

export default plugin;
